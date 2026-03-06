-- Migration: Change notes id from SERIAL to UUID v4
-- Run after migrate_to_uuid.sql if notes table exists with SERIAL id

DROP TABLE IF EXISTS notes CASCADE;

CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX ix_notes_patient_id ON notes(patient_id);
