-- Add allergies, conditions, blood_type, status to patients
ALTER TABLE patients ADD COLUMN IF NOT EXISTS allergies TEXT;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS conditions TEXT;
ALTER TABLE patients ADD COLUMN IF NOT EXISTS blood_type VARCHAR(20) DEFAULT 'Unknown';
ALTER TABLE patients ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Out Patient';
