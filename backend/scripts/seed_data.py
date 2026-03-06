"""Seed the database with 15-20 sample patients."""

import os
import sys
from datetime import date, timedelta
import random

# Add parent so we can import app
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy.orm import Session
from app.database import engine, SessionLocal, Base
from app.models import Patient, Note

# Sample data for realistic patient names
FIRST_NAMES = [
    "James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda",
    "William", "Elizabeth", "David", "Barbara", "Richard", "Susan", "Joseph", "Jessica",
]
LAST_NAMES = [
    "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
    "Rodriguez", "Martinez", "Hernandez", "Lopez", "Wilson", "Anderson", "Thomas",
]

BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"]
PATIENT_STATUSES = ["Out Patient", "In Patient", "Discharged"]
ALLERGIES_SAMPLES = [None, None, "Penicillin", "Peanuts", "Latex", "Sulfa drugs"]
CONDITIONS_SAMPLES = [None, None, "Type 2 diabetes", "Hypertension", "Asthma", "COPD"]

# Sample note content snippets
NOTE_SNIPPETS = [
    "Patient presented with mild headache. Advised rest and hydration.",
    "Follow-up visit. Blood pressure within normal range.",
    "Annual physical completed. Labs ordered for next visit.",
    "Patient reports improved sleep after medication adjustment.",
    "Discussed diet and exercise plan. Patient motivated to make changes.",
    "Routine checkup. No concerns reported.",
    "Follow-up on previous symptoms. Condition improving.",
    "Patient educated on medication compliance.",
]

# Sample SOAP note sections (Subjective, Objective, Assessment, Plan)
SOAP_SNIPPETS = [
    {
        "subjective": "Patient reports headache for 2 days, worse in mornings. Denies fever, nausea, or vision changes.",
        "objective": "BP 118/76, HR 72. Alert, oriented. No focal neurologic deficits. Fundoscopic exam normal.",
        "assessment": "Tension-type headache, likely stress-related.",
        "plan": "OTC ibuprofen PRN. Hydration. Return if worsening or new symptoms.",
    },
    {
        "subjective": "Follow-up for hypertension. Reports compliance with lisinopril. No chest pain or shortness of breath.",
        "objective": "BP 128/82 (improved from 145/92). Weight stable. Heart regular, no edema.",
        "assessment": "Hypertension, improved with current regimen.",
        "plan": "Continue lisinopril 10mg daily. Recheck BP in 4 weeks. Low-sodium diet counseling.",
    },
    {
        "subjective": "Annual wellness visit. No acute complaints. Reviews medications and preventive care.",
        "objective": "Vitals WNL. Physical exam unremarkable. Last colonoscopy 2 years ago, normal.",
        "assessment": "Healthy adult, preventive care up to date.",
        "plan": "Labs: CBC, CMP, lipid panel, HbA1c. Mammogram due. Flu shot offered.",
    },
    {
        "subjective": "Reports improved sleep after trazodone increase. Less daytime fatigue. Mood stable.",
        "objective": "Well-appearing. Mood congruent. No SI. Sleep hygiene discussed.",
        "assessment": "Insomnia, improved with medication adjustment.",
        "plan": "Continue trazodone 50mg HS. Follow up in 6 weeks. Consider sleep study if recurrence.",
    },
    {
        "subjective": "Wants to lose weight. Motivated to change diet and increase activity. No chest pain or dyspnea.",
        "objective": "BMI 31. BP 122/78. Cardiovascular exam normal.",
        "assessment": "Obesity, class I. Ready for lifestyle intervention.",
        "plan": "Dietitian referral. 150 min/week exercise goal. Metformin for metabolic support discussed.",
    },
    {
        "subjective": "Routine checkup. No complaints. Denies pain, fatigue, or other symptoms.",
        "objective": "Vitals normal. General appearance healthy. Exam within normal limits.",
        "assessment": "Well adult, no acute issues.",
        "plan": "Continue current health maintenance. Next annual in 1 year.",
    },
    {
        "subjective": "Follow-up for URI. Cough improving. No fever x 3 days. Able to sleep through night.",
        "objective": "Lungs clear bilaterally. No wheeze. O2 sat 98% RA.",
        "assessment": "Post-viral cough, resolving.",
        "plan": "Symptomatic care. Return if fever returns or dyspnea develops.",
    },
    {
        "subjective": "Patient states understanding of medication regimen. Asks about side effects of metformin.",
        "objective": "Able to repeat back dosing schedule. Engaged in discussion.",
        "assessment": "Health literacy adequate. Medication education provided.",
        "plan": "Continue metformin with meals. GI upset usually improves with time. Call with questions.",
    },
]


def random_date_of_birth() -> date:
    """Generate a random DOB (age 18-90)."""
    today = date.today()
    max_age = 90
    min_age = 18
    days_ago = random.randint(min_age * 365, max_age * 365)
    return today - timedelta(days=days_ago)


def create_seed_patients(db: Session, count: int = 18) -> list[Patient]:
    """Create seed patients with optional notes."""
    patients = []
    used_names = set()

    for _ in range(count):
        # Avoid duplicate names
        while True:
            first = random.choice(FIRST_NAMES)
            last = random.choice(LAST_NAMES)
            key = (first, last)
            if key not in used_names:
                used_names.add(key)
                break

        patient = Patient(
            first_name=first,
            last_name=last,
            date_of_birth=random_date_of_birth(),
            allergies=random.choice(ALLERGIES_SAMPLES),
            conditions=random.choice(CONDITIONS_SAMPLES),
            blood_type=random.choice(BLOOD_TYPES),
            status=random.choice(PATIENT_STATUSES),
        )
        db.add(patient)
        db.flush()  # Get ID

        # Add 0-3 notes per patient
        num_notes = random.randint(0, 3)
        for _ in range(num_notes):
            note = Note(
                patient_id=patient.id,
                content=random.choice(NOTE_SNIPPETS),
                soap=random.choice(SOAP_SNIPPETS),
            )
            db.add(note)

        patients.append(patient)

    return patients


def main():
    """Create schema and seed data."""
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()
    try:
        # Check if already seeded
        existing = db.query(Patient).count()
        if existing > 0:
            print(f"Database already has {existing} patients. Skipping seed.")
            return

        create_seed_patients(db, count=18)
        db.commit()
        print("Seeded 18 patients with notes.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
