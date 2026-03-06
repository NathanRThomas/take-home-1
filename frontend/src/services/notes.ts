import { api } from '../lib/api';

export interface SoapData {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface Note {
  id: string;
  patient_id: string;
  content: string;
  soap: SoapData | null;
  created_at: string;
}

export interface NoteCreatePayload {
  content: string;
  soap?: SoapData | null;
}

export function fetchNotes(
  patientId: string,
  sortOrder: 'asc' | 'desc' = 'desc'
): Promise<Note[]> {
  return api.get<Note[]>(
    `/patients/${patientId}/notes?sort_order=${sortOrder}`
  );
}

export function createNote(
  patientId: string,
  payload: NoteCreatePayload
): Promise<Note> {
  return api.post<Note>(`/patients/${patientId}/notes`, payload);
}

export function deleteNote(patientId: string, noteId: string): Promise<void> {
  return api.delete(`/patients/${patientId}/notes/${noteId}`);
}
