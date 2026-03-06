"""Patient summary generation."""

from datetime import date
from uuid import UUID

from pydantic import BaseModel

from app.config import settings
from app.models import Patient, Note


class PatientSummaryResponse(BaseModel):
    """Structured summary for a patient."""

    heading: str
    summary: str


def _calculate_age(dob: date) -> int:
    """Calculate age from date of birth."""
    today = date.today()
    age = today.year - dob.year
    if (today.month, today.day) < (dob.month, dob.day):
        age -= 1
    return age


def _build_template_summary(patient: Patient, notes: list[Note]) -> PatientSummaryResponse:
    """Build a simple template summary when no LLM key is available."""
    age = _calculate_age(patient.date_of_birth)
    heading = f"{patient.first_name} {patient.last_name} | Age {age} | DOB {patient.date_of_birth} | MRN {patient.id}"
    extra = []
    if getattr(patient, "blood_type", None):
        extra.append(f"Blood type: {patient.blood_type}")
    if getattr(patient, "status", None):
        extra.append(f"Status: {patient.status}")
    if getattr(patient, "allergies", None) and patient.allergies.strip():
        extra.append(f"Allergies: {patient.allergies}")
    if getattr(patient, "conditions", None) and patient.conditions.strip():
        extra.append(f"Conditions: {patient.conditions}")
    if extra:
        heading += " | " + " | ".join(extra)
    lines = [f"- {n.content}" for n in notes]
    summary = "\n".join(lines) if lines else "No notes on file."
    return PatientSummaryResponse(heading=heading, summary=summary)


def _build_llm_summary(patient: Patient, notes: list[Note]) -> PatientSummaryResponse:
    """Build summary using Claude API."""
    import anthropic

    age = _calculate_age(patient.date_of_birth)
    notes_text = "\n".join(
        f"[{n.created_at}] {n.content}" for n in sorted(notes, key=lambda x: x.created_at)
    ) or "No notes on file."

    extra_info = []
    if getattr(patient, "allergies", None) and patient.allergies.strip():
        extra_info.append(f"- Allergies: {patient.allergies}")
    if getattr(patient, "conditions", None) and patient.conditions.strip():
        extra_info.append(f"- Conditions: {patient.conditions}")
    if getattr(patient, "blood_type", None):
        extra_info.append(f"- Blood type: {patient.blood_type}")
    if getattr(patient, "status", None):
        extra_info.append(f"- Status: {patient.status}")
    extra_block = "\n".join(extra_info) + "\n" if extra_info else ""

    prompt = f"""You are a medical assistant. Generate a concise patient summary for a physician reviewing this case.

Patient information:
- Name: {patient.first_name} {patient.last_name}
- Date of birth: {patient.date_of_birth} (Age {age})
- Medical Record Number (MRN): {patient.id}
{extra_block}
Clinical notes:
{notes_text}

Provide a structured response in exactly this format:

HEADING:
[One line with patient identifiers: name, age, DOB, MRN]

SUMMARY:
[A coherent narrative (2-4 paragraphs) summarizing the patient's condition. Include key clinical information: diagnoses, medications, observations, and any notable follow-up needs. Write for a physician audience.]"""

    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)
    response = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        messages=[{"role": "user", "content": prompt}],
    )

    text = response.content[0].text if response.content else ""
    parts = text.split("SUMMARY:", 1)
    heading = parts[0].replace("HEADING:", "").strip() if len(parts) > 1 else ""
    summary = parts[1].strip() if len(parts) > 1 else text

    if not heading:
        heading = f"{patient.first_name} {patient.last_name} | Age {age} | DOB {patient.date_of_birth} | MRN {patient.id}"

    return PatientSummaryResponse(heading=heading, summary=summary)


def generate_summary(patient: Patient, notes: list[Note]) -> PatientSummaryResponse:
    """Generate patient summary. Uses LLM if API key is set, else template."""
    if settings.anthropic_api_key:
        return _build_llm_summary(patient, notes)
    return _build_template_summary(patient, notes)
