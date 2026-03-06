"""Pydantic schemas for Note."""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, field_validator


class SoapData(BaseModel):
    """SOAP note sections: Subjective, Objective, Assessment, Plan."""

    subjective: str = ""
    objective: str = ""
    assessment: str = ""
    plan: str = ""


class NoteCreate(BaseModel):
    content: str = ""
    soap: SoapData | None = None


class NoteResponse(BaseModel):
    id: UUID
    patient_id: UUID
    content: str
    soap: SoapData = SoapData()
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @field_validator("soap", mode="before")
    @classmethod
    def parse_soap(cls, v: dict | SoapData | None) -> SoapData:
        if v is None:
            return SoapData()
        if isinstance(v, SoapData):
            return v
        if isinstance(v, dict):
            return SoapData(
                subjective=v.get("subjective", "") or "",
                objective=v.get("objective", "") or "",
                assessment=v.get("assessment", "") or "",
                plan=v.get("plan", "") or "",
            )
        return SoapData()
