import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import { ChevronUp, ChevronDown } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchPatient,
  fetchPatientSummary,
  updatePatient,
  deletePatient,
} from '../services/patients';
import { fetchNotes, createNote, deleteNote, type Note } from '../services/notes';
import { NoteModal } from '../components/NoteModal';
import { SummaryModal } from '../components/SummaryModal';
import { Toast } from '../components/Toast';
import { BLOOD_TYPES, PATIENT_STATUSES } from '../types/patient';

function toDate(d: string | undefined): Date | null {
  if (!d) return null;
  const parsed = new Date(d);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function toYYYYMMDD(d: Date | null): string {
  if (!d) return '';
  return d.toISOString().slice(0, 10);
}

function getField(p: Record<string, unknown>, snake: string, camel: string): string {
  return String(p[snake] ?? p[camel] ?? '');
}

function formatNoteDate(s: string): string {
  const d = new Date(s);
  const mo = d.toLocaleString('en-US', { month: 'short' });
  const day = d.getDate();
  const year = d.getFullYear();
  const h = d.getHours().toString().padStart(2, '0');
  const m = d.getMinutes().toString().padStart(2, '0');
  const sec = d.getSeconds().toString().padStart(2, '0');
  return `${mo} ${day}, ${year} ${h}:${m}:${sec}`;
}

function truncate(str: string, maxLen: number): string {
  if (!str || str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '…';
}

export function PatientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [first_name, setFirstName] = useState('');
  const [last_name, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState<Date | null>(null);
  const [allergies, setAllergies] = useState('');
  const [conditions, setConditions] = useState('');
  const [bloodType, setBloodType] = useState('Unknown');
  const [status, setStatus] = useState('Out Patient');
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [notesSortOrder, setNotesSortOrder] = useState<'asc' | 'desc'>('desc');
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryData, setSummaryData] = useState<{ heading: string; summary: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const { data: patient, isLoading: fetching } = useQuery({
    queryKey: ['patient', id],
    queryFn: () => fetchPatient(id!),
    enabled: !!id,
  });

  // Populate form when patient loads
  useEffect(() => {
    if (patient) {
      const p = patient as Record<string, unknown>;
      setFirstName(getField(p, 'first_name', 'firstName'));
      setLastName(getField(p, 'last_name', 'lastName'));
      setDateOfBirth(toDate(getField(p, 'date_of_birth', 'dateOfBirth')));
      setAllergies(getField(p, 'allergies', 'allergies'));
      setConditions(getField(p, 'conditions', 'conditions'));
      setBloodType(getField(p, 'blood_type', 'bloodType') || 'Unknown');
      setStatus(getField(p, 'status', 'status') || 'Out Patient');
    }
  }, [patient]);

  const resetFormFromPatient = () => {
    if (patient) {
      const p = patient as Record<string, unknown>;
      setFirstName(getField(p, 'first_name', 'firstName'));
      setLastName(getField(p, 'last_name', 'lastName'));
      setDateOfBirth(toDate(getField(p, 'date_of_birth', 'dateOfBirth')));
      setAllergies(getField(p, 'allergies', 'allergies'));
      setConditions(getField(p, 'conditions', 'conditions'));
      setBloodType(getField(p, 'blood_type', 'bloodType') || 'Unknown');
      setStatus(getField(p, 'status', 'status') || 'Out Patient');
    }
  };

  const { data: notes = [], isLoading: notesLoading } = useQuery({
    queryKey: ['notes', id, notesSortOrder],
    queryFn: () => fetchNotes(id!, notesSortOrder),
    enabled: !!id,
  });

  const handleCreateNote = async (
    content: string,
    soap: { subjective: string; objective: string; assessment: string; plan: string }
  ) => {
    if (!id) return;
    await createNote(id, {
      content,
      soap:
        soap.subjective || soap.objective || soap.assessment || soap.plan
          ? soap
          : undefined,
    });
    queryClient.invalidateQueries({ queryKey: ['notes', id] });
  };

  const handleDeleteNoteFromModal = async (noteId: string) => {
    if (!id) return;
    await deleteNote(id, noteId);
    queryClient.invalidateQueries({ queryKey: ['notes', id] });
    setSelectedNote(null);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id || !isEditing) return;
    if (first_name.trim() === '' || last_name.trim() === '' || dateOfBirth === null) return;
    setError(null);
    setLoading(true);
    try {
      await updatePatient(id, {
        first_name: first_name.trim() || undefined,
        last_name: last_name.trim() || undefined,
        date_of_birth: toYYYYMMDD(dateOfBirth) || undefined,
        allergies: allergies.trim() || null,
        conditions: conditions.trim() || null,
        blood_type: bloodType || undefined,
        status: status || undefined,
      });
      queryClient.invalidateQueries({ queryKey: ['patient', id] });
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['patientCount'] });
      setIsEditing(false);
      setToast({ message: 'Patient updated successfully', type: 'success' });
    } catch (err) {
      setError((err as Error).message);
      setToast({ message: 'There was an issue with your request', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    setIsEditing(false);
    setDeleteConfirm(false);
    resetFormFromPatient();
  };

  const handleDelete = async () => {
    if (!id) return;
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await deletePatient(id);
      queryClient.invalidateQueries({ queryKey: ['patients'] });
      queryClient.invalidateQueries({ queryKey: ['patientCount'] });
      navigate('/patients');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
      setDeleteConfirm(false);
    }
  };

  const handleSummarize = async () => {
    if (!id) return;
    setSummaryOpen(true);
    setSummaryLoading(true);
    setSummaryData(null);
    setError(null);
    try {
      const data = await fetchPatientSummary(id);
      setSummaryData({ heading: data.heading, summary: data.summary });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSummaryLoading(false);
    }
  };

  if (!id) {
    return (
      <div className="text-red-600">Invalid patient ID</div>
    );
  }

  if (fetching && !patient) {
    return <div className="text-slate-500">Loading...</div>;
  }

  if (!patient) {
    return (
      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-800">Patient not found</h2>
      </div>
    );
  }

  const isFormValid =
    first_name.trim() !== '' && last_name.trim() !== '' && dateOfBirth !== null;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                type="button"
                onClick={handleUpdate}
                disabled={loading || !isFormValid}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Update'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleEdit}
                className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleDelete}
                disabled={loading}
                className={`px-4 py-2 rounded-lg ${
                  deleteConfirm
                    ? 'bg-red-600 text-white hover:bg-red-700'
                    : 'border border-red-300 text-red-700 hover:bg-red-50'
                }`}
              >
                {deleteConfirm ? 'Are you sure?' : 'Delete'}
              </button>
            </>
          )}
        </div>
        <button
          type="button"
          onClick={handleSummarize}
          disabled={summaryLoading}
          className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 disabled:opacity-50"
        >
          {summaryLoading ? 'Generating...' : 'Summarize'}
        </button>
      </div>

      <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">First name</label>
          <input
            type="text"
            value={first_name}
            onChange={(e) => setFirstName(e.target.value)}
            readOnly={!isEditing}
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : first_name.trim() === '' ? 'border-red-500 bg-white' : 'border-slate-300 bg-white'
            }`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Last name</label>
          <input
            type="text"
            value={last_name}
            onChange={(e) => setLastName(e.target.value)}
            readOnly={!isEditing}
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : last_name.trim() === '' ? 'border-red-500 bg-white' : 'border-slate-300 bg-white'
            }`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Date of birth</label>
          <DatePicker
            selected={dateOfBirth}
            onChange={(d) => setDateOfBirth(d)}
            dateFormat="yyyy-MM-dd"
            maxDate={new Date()}
            placeholderText="Select date"
            popperClassName="!z-[9999]"
            disabled={!isEditing}
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : dateOfBirth === null ? 'border-red-500 bg-white' : 'border-slate-300 bg-white'
            }`}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Allergies</label>
          <input
            type="text"
            value={allergies}
            onChange={(e) => setAllergies(e.target.value)}
            readOnly={!isEditing}
            placeholder="e.g. Penicillin, peanuts"
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : 'border-slate-300 bg-white'
            }`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Conditions</label>
          <input
            type="text"
            value={conditions}
            onChange={(e) => setConditions(e.target.value)}
            readOnly={!isEditing}
            placeholder="e.g. Type 2 diabetes, hypertension"
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : 'border-slate-300 bg-white'
            }`}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Blood Type</label>
          <select
            value={bloodType}
            onChange={(e) => setBloodType(e.target.value)}
            disabled={!isEditing}
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : 'border-slate-300 bg-white'
            }`}
          >
            {BLOOD_TYPES.map((bt) => (
              <option key={bt} value={bt}>{bt}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            disabled={!isEditing}
            className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              !isEditing ? 'bg-slate-50 border-slate-200 cursor-default' : 'border-slate-300 bg-white'
            }`}
          >
            {PATIENT_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        {error && (
          <div className="md:col-span-3 w-full rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
        )}
      </form>

      <hr className="border-slate-200 my-8" />

      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800">Notes</h3>
        <button
          type="button"
          onClick={() => {
            setSelectedNote(null);
            setNoteModalOpen(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Create Note
        </button>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 overflow-x-auto">
          {notesLoading ? (
            <div className="p-8 text-center text-slate-500">Loading notes...</div>
          ) : (
            <table className="w-full min-w-[800px]">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left">
                    <button
                      type="button"
                      onClick={() =>
                        setNotesSortOrder((o) => (o === 'desc' ? 'asc' : 'desc'))
                      }
                      className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1"
                    >
                      Created
                      {notesSortOrder === 'desc' ? (
                        <ChevronDown className="h-4 w-4 inline" strokeWidth={2} />
                      ) : (
                        <ChevronUp className="h-4 w-4 inline" strokeWidth={2} />
                      )}
                    </button>
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">
                    Note
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">
                    Subjective
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">
                    Objective
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">
                    Assessment
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">
                    Plan
                  </th>
                </tr>
              </thead>
              <tbody>
                {notes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                      No notes yet.
                    </td>
                  </tr>
                ) : (
                  notes.map((note) => {
                    const soap = note.soap ?? {};
                    const getSoap = (k: string) =>
                      truncate(String((soap as Record<string, string>)[k] ?? ''), 50);
                    return (
                      <tr
                        key={note.id}
                        onClick={() => {
                          setSelectedNote(note);
                          setNoteModalOpen(true);
                        }}
                        className="border-b border-slate-100 last:border-0 cursor-pointer hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-4 py-3 text-slate-600 text-sm whitespace-nowrap">
                          {formatNoteDate(note.created_at)}
                        </td>
                        <td className="px-4 py-3 text-slate-900 max-w-[200px]">
                          {truncate(note.content, 50)}
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-[150px]">
                          {getSoap('subjective')}
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-[150px]">
                          {getSoap('objective')}
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-[150px]">
                          {getSoap('assessment')}
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-[150px]">
                          {getSoap('plan')}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <NoteModal
        isOpen={noteModalOpen}
        onClose={() => {
          setNoteModalOpen(false);
          setSelectedNote(null);
        }}
        onCreate={handleCreateNote}
        onDelete={selectedNote ? handleDeleteNoteFromModal : undefined}
        note={selectedNote}
      />

      <SummaryModal
        isOpen={summaryOpen}
        onClose={() => setSummaryOpen(false)}
        heading={summaryData?.heading ?? 'Patient Summary'}
        summary={summaryData?.summary ?? (summaryLoading ? 'Loading...' : '')}
      />

      {toast && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}
