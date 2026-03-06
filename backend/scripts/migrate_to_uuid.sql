-- Migration: Change patient id from INTEGER to UUID v4
-- Run this, then: python scripts/seed_data.py

-- 1. Drop dependent table first (notes has FK to patients)
DROP TABLE IF EXISTS notes CASCADE;

-- 2. Drop patients and recreate with UUID
DROP TABLE IF EXISTS patients CASCADE;

-- 3. Create patients with UUID primary key
CREATE TABLE patients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    date_of_birth DATE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- 4. Create notes with UUID primary key
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX ix_notes_patient_id ON notes(patient_id);
