import { api } from '../lib/api';
import type { Patient, PatientListResponse, SortField, SortOrder } from '../types/patient';

export interface PatientCreateInput {
  first_name: string;
  last_name: string;
  date_of_birth: string; // YYYY-MM-DD
  allergies?: string | null;
  conditions?: string | null;
  blood_type?: string;
  status?: string;
}

export interface PatientUpdateInput {
  first_name?: string;
  last_name?: string;
  date_of_birth?: string; // YYYY-MM-DD
  allergies?: string | null;
  conditions?: string | null;
  blood_type?: string;
  status?: string;
}

export interface PatientCountByStatus {
  status: string;
  count: number;
}

export interface PatientCountResponse {
  by_status: PatientCountByStatus[];
  total: number;
}

export function fetchPatientCount(): Promise<PatientCountResponse> {
  return api.get<PatientCountResponse>('/patients/count');
}

export function fetchPatients(params: {
  page?: number;
  limit?: number;
  search?: string;
  sort_by?: SortField;
  sort_order?: SortOrder;
}): Promise<PatientListResponse> {
  const sp = new URLSearchParams();
  if (params.page != null) sp.set('page', String(params.page));
  if (params.limit != null) sp.set('limit', String(params.limit));
  if (params.search) sp.set('search', params.search);
  if (params.sort_by) sp.set('sort_by', params.sort_by);
  if (params.sort_order) sp.set('sort_order', params.sort_order);
  const qs = sp.toString();
  return api.get<PatientListResponse>(`/patients${qs ? `?${qs}` : ''}`);
}

export function fetchPatient(id: string): Promise<Patient> {
  return api.get<Patient>(`/patients/${id}`);
}

export interface PatientSummary {
  heading: string;
  summary: string;
}

export function fetchPatientSummary(id: string): Promise<PatientSummary> {
  return api.get<PatientSummary>(`/patients/${id}/summary`);
}

export function createPatient(data: PatientCreateInput): Promise<Patient> {
  return api.post<Patient>('/patients', data);
}

export function updatePatient(id: string, data: PatientUpdateInput): Promise<Patient> {
  return api.put<Patient>(`/patients/${id}`, data);
}

export function deletePatient(id: string): Promise<void> {
  return api.delete(`/patients/${id}`);
}
