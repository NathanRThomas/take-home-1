-- Migration: Add SOAP JSONB column to notes table
ALTER TABLE notes ADD COLUMN IF NOT EXISTS soap JSONB;
