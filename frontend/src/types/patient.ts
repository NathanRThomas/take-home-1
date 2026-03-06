export const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'] as const;
export const PATIENT_STATUSES = ['Out Patient', 'In Patient', 'Discharged'] as const;

export type BloodType = (typeof BLOOD_TYPES)[number];
export type PatientStatus = (typeof PATIENT_STATUSES)[number];

export interface Patient {
  id: string;  // UUID v4
  first_name: string;
  last_name: string;
  date_of_birth: string;
  allergies?: string | null;
  conditions?: string | null;
  blood_type: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface PatientListResponse {
  items: Patient[];
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export type SortField = 'id' | 'first_name' | 'last_name' | 'date_of_birth' | 'created_at';
export type SortOrder = 'asc' | 'desc';
