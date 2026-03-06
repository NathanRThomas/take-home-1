"""Patient model."""

import uuid

from sqlalchemy import Column, String, Date, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class Patient(Base):
    """Patient entity."""

    __tablename__ = "patients"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    date_of_birth = Column(Date, nullable=False)
    allergies = Column(String(500), nullable=True)
    conditions = Column(String(500), nullable=True)
    blood_type = Column(String(20), nullable=False, default="Unknown")
    status = Column(String(50), nullable=False, default="Out Patient")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
    deleted_at = Column(DateTime(timezone=True), nullable=True)

    notes = relationship("Note", back_populates="patient", cascade="all, delete-orphan")
