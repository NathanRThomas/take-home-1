"""Patient CRUD endpoints."""

from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select, func, or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Patient, Note
from app.schemas.patient import PatientCreate, PatientUpdate, PatientResponse, PatientListResponse, PATIENT_STATUSES
from app.schemas.note import NoteCreate, NoteResponse
from app.services.summary import PatientSummaryResponse, generate_summary

router = APIRouter(prefix="/patients", tags=["patients"])


@router.get("/count")
def get_patient_count(db: Session = Depends(get_db)):
    """Get counts of active (non-deleted) patients by status."""
    rows = db.execute(
        select(Patient.status, func.count().label("count"))
        .where(Patient.deleted_at.is_(None))
        .group_by(Patient.status)
    ).all()
    by_status = {row.status: row.count for row in rows}
    for s in PATIENT_STATUSES:
        if s not in by_status:
            by_status[s] = 0
    total = sum(by_status.values())
    return {
        "by_status": [{"status": s, "count": by_status[s]} for s in PATIENT_STATUSES],
        "total": total,
    }


@router.get("", response_model=PatientListResponse)
def list_patients(
    db: Session = Depends(get_db),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(10, ge=1, le=100, description="Items per page"),
    search: str | None = Query(None, description="Search first/last name"),
    sort_by: str = Query("last_name", description="Sort field"),
    sort_order: str = Query("asc", description="Sort direction"),
):
    """List patients with pagination, search, and sort."""
    allowed_sort = {"id", "first_name", "last_name", "date_of_birth", "created_at"}
    if sort_by not in allowed_sort:
        sort_by = "last_name"
    if sort_order not in ("asc", "desc"):
        sort_order = "asc"

    order_col = getattr(Patient, sort_by)
    order_fn = order_col.asc() if sort_order == "asc" else order_col.desc()

    base_filt = Patient.deleted_at.is_(None)
    q = select(Patient).where(base_filt)
    count_q = select(func.count()).select_from(Patient).where(base_filt)

    if search and search.strip():
        term = f"%{search.strip()}%"
        search_filt = or_(
            Patient.first_name.ilike(term),
            Patient.last_name.ilike(term),
        )
        q = q.where(search_filt)
        count_q = count_q.where(search_filt)

    total = db.scalar(count_q)
    items = list(db.scalars(q.order_by(order_fn).offset((page - 1) * limit).limit(limit)))
    pages = (total + limit - 1) // limit if total else 0

    return PatientListResponse(
        items=[PatientResponse.model_validate(p) for p in items],
        total=total,
        page=page,
        limit=limit,
        pages=pages,
    )


@router.get("/{patient_id}/notes", response_model=list[NoteResponse])
def list_notes(
    patient_id: UUID,
    db: Session = Depends(get_db),
    sort_order: str = Query("desc", description="Sort by created_at: asc or desc"),
):
    """Get all non-deleted notes for a patient."""
    patient = db.get(Patient, patient_id)
    if not patient or patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    order = Note.created_at.desc() if sort_order == "desc" else Note.created_at.asc()
    notes = list(
        db.scalars(
            select(Note)
            .where(Note.patient_id == patient_id, Note.deleted_at.is_(None))
            .order_by(order)
        )
    )
    return [NoteResponse.model_validate(n) for n in notes]


@router.post("/{patient_id}/notes", response_model=NoteResponse, status_code=201)
def create_note(patient_id: UUID, data: NoteCreate, db: Session = Depends(get_db)):
    """Create a new note for a patient."""
    patient = db.get(Patient, patient_id)
    if not patient or patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    content = (data.content or "").strip()
    soap_dict = None
    if data.soap:
        soap_dict = {
            "subjective": (data.soap.subjective or "").strip(),
            "objective": (data.soap.objective or "").strip(),
            "assessment": (data.soap.assessment or "").strip(),
            "plan": (data.soap.plan or "").strip(),
        }
        if not any(soap_dict.values()):
            soap_dict = None
    has_content = bool(content) or (soap_dict is not None and any(soap_dict.values()))
    if not has_content:
        raise HTTPException(
            status_code=400,
            detail="At least one field (content or SOAP) must have content",
        )
    note = Note(patient_id=patient_id, content=content or "", soap=soap_dict)
    db.add(note)
    db.commit()
    db.refresh(note)
    return NoteResponse.model_validate(note)


@router.get("/{patient_id}/summary", response_model=PatientSummaryResponse)
def get_patient_summary(patient_id: UUID, db: Session = Depends(get_db)):
    """Generate a patient summary from profile and notes. Uses LLM if ANTHROPIC_API_KEY is set."""
    patient = db.get(Patient, patient_id)
    if not patient or patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    notes = list(
        db.scalars(
            select(Note)
            .where(Note.patient_id == patient_id, Note.deleted_at.is_(None))
            .order_by(Note.created_at.asc())
        )
    )
    return generate_summary(patient, notes)


@router.delete("/{patient_id}/notes/{note_id}", status_code=204)
def delete_note(patient_id: UUID, note_id: UUID, db: Session = Depends(get_db)):
    """Soft-delete a note (sets deleted_at)."""
    patient = db.get(Patient, patient_id)
    if not patient or patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    note = db.get(Note, note_id)
    if not note or note.patient_id != patient_id:
        raise HTTPException(status_code=404, detail="Note not found")
    if note.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Note not found")
    note.deleted_at = datetime.now(timezone.utc)
    db.commit()
    return None


@router.get("/{patient_id}", response_model=PatientResponse)
def get_patient(patient_id: UUID, db: Session = Depends(get_db)):
    """Get a single patient by ID."""
    patient = db.get(Patient, patient_id)
    if not patient or patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    return PatientResponse.model_validate(patient)


@router.post("", response_model=PatientResponse, status_code=201)
def create_patient(data: PatientCreate, db: Session = Depends(get_db)):
    """Create a new patient. ID is always generated by the backend."""
    patient = Patient(
        first_name=data.first_name,
        last_name=data.last_name,
        date_of_birth=data.date_of_birth,
        allergies=data.allergies,
        conditions=data.conditions,
        blood_type=data.blood_type or "Unknown",
        status=data.status or "Out Patient",
    )
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return PatientResponse.model_validate(patient)


@router.put("/{patient_id}", response_model=PatientResponse)
def update_patient(patient_id: UUID, data: PatientUpdate, db: Session = Depends(get_db)):
    """Update an existing patient."""
    patient = db.get(Patient, patient_id)
    if not patient or patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(patient, k, v)
    db.commit()
    db.refresh(patient)
    return PatientResponse.model_validate(patient)


@router.delete("/{patient_id}", status_code=204)
def delete_patient(patient_id: UUID, db: Session = Depends(get_db)):
    """Soft-delete a patient (sets deleted_at)."""
    patient = db.get(Patient, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    if patient.deleted_at is not None:
        raise HTTPException(status_code=404, detail="Patient not found")
    patient.deleted_at = datetime.now(timezone.utc)
    db.commit()
    return None
