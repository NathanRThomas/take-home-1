import { useState, useEffect } from 'react';
import type { Note, SoapData } from '../services/notes';

interface NoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (content: string, soap: SoapData) => Promise<void>;
  onDelete?: (noteId: string) => Promise<void>;
  note?: Note | null;
}

export function NoteModal({
  isOpen,
  onClose,
  onCreate,
  onDelete,
  note,
}: NoteModalProps) {
  const [content, setContent] = useState('');
  const [subjective, setSubjective] = useState('');
  const [objective, setObjective] = useState('');
  const [assessment, setAssessment] = useState('');
  const [plan, setPlan] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const isViewMode = !!note;

  useEffect(() => {
    if (isOpen) {
      if (note) {
        setContent(note.content ?? '');
        const s = note.soap;
        setSubjective(s?.subjective ?? '');
        setObjective(s?.objective ?? '');
        setAssessment(s?.assessment ?? '');
        setPlan(s?.plan ?? '');
        setDeleteConfirm(false);
      } else {
        setContent('');
        setSubjective('');
        setObjective('');
        setAssessment('');
        setPlan('');
      }
      setError(null);
    }
  }, [isOpen, note]);

  const hasAnyContent =
    content.trim() !== '' ||
    subjective.trim() !== '' ||
    objective.trim() !== '' ||
    assessment.trim() !== '' ||
    plan.trim() !== '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return;
    if (!hasAnyContent) {
      setError('At least one field is required');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await onCreate(content.trim(), {
        subjective: subjective.trim(),
        objective: objective.trim(),
        assessment: assessment.trim(),
        plan: plan.trim(),
      });
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!note || !onDelete) return;
    if (!deleteConfirm) {
      setDeleteConfirm(true);
      return;
    }
    setLoading(true);
    try {
      await onDelete(note.id);
      onClose();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
      setDeleteConfirm(false);
    }
  };

  const handleClose = () => {
    setContent('');
    setSubjective('');
    setObjective('');
    setAssessment('');
    setPlan('');
    setError(null);
    setDeleteConfirm(false);
    onClose();
  };

  if (!isOpen) return null;

  const soapFields = [
    { label: 'Subjective', value: subjective, setter: setSubjective, desc: "Patient's reported symptoms and history" },
    { label: 'Objective', value: objective, setter: setObjective, desc: "Clinician's observations, exam findings, test results" },
    { label: 'Assessment', value: assessment, setter: setAssessment, desc: "Clinician's diagnoses or summary" },
    { label: 'Plan', value: plan, setter: setPlan, desc: 'Treatment plan or next steps' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto py-8">
      <div
        className="fixed inset-0 bg-black/50"
        onClick={handleClose}
        aria-hidden
      />
      <div className="relative bg-white rounded-lg shadow-xl w-full max-w-lg mx-4 p-6 my-8">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {isViewMode ? 'View Note' : 'Create Note'}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Note</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              readOnly={isViewMode}
              rows={2}
              placeholder="General note content"
              className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                isViewMode ? 'bg-slate-50 border-slate-200 cursor-default' : 'border-slate-300 bg-white'
              }`}
            />
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-4">
            <h4 className="text-sm font-semibold text-slate-700 mb-3">SOAP Format</h4>
            {soapFields.map(({ label, value, setter, desc }) => (
              <div key={label}>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {label}
                <span className="font-normal text-slate-500 ml-1">– {desc}</span>
              </label>
              <textarea
                value={value}
                onChange={(e) => setter(e.target.value)}
                readOnly={isViewMode}
                rows={2}
                placeholder={isViewMode ? '' : `Enter ${label.toLowerCase()}...`}
                className={`w-full px-3 py-2 border rounded-lg text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  isViewMode ? 'bg-slate-50 border-slate-200 cursor-default' : 'border-slate-300 bg-white'
                }`}
              />
              </div>
            ))}
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>
          )}

          <div className="flex gap-2 pt-4 justify-end">
            {isViewMode ? (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading}
                  className={`px-4 py-2 rounded-lg ${
                    deleteConfirm
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'border border-red-300 text-red-700 hover:bg-red-50'
                  } disabled:opacity-50`}
                >
                  {loading ? '...' : deleteConfirm ? 'Sure?' : 'Delete'}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !hasAnyContent}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? 'Creating...' : 'Create'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
