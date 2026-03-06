"""Pydantic schemas for Patient."""

from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


BLOOD_TYPES = ("A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown")
PATIENT_STATUSES = ("Out Patient", "In Patient", "Discharged")


class PatientBase(BaseModel):
    first_name: str
    last_name: str
    date_of_birth: date
    allergies: str | None = None
    conditions: str | None = None
    blood_type: str = "Unknown"
    status: str = "Out Patient"


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    date_of_birth: date | None = None
    allergies: str | None = None
    conditions: str | None = None
    blood_type: str | None = None
    status: str | None = None


class PatientResponse(PatientBase):
    id: UUID
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class PatientListResponse(BaseModel):
    items: list[PatientResponse]
    total: int
    page: int
    limit: int
    pages: int
