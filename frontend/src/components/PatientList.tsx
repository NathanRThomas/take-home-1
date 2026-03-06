import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronUp, ChevronDown, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { usePatients } from '../hooks/usePatients';
import { PatientModal } from './PatientModal';
import type { SortField, SortOrder } from '../types/patient';

/** Get field from patient, supporting both snake_case and camelCase API responses */
function getField(p: Record<string, unknown>, snake: string, camel: string): string {
  return String(p[snake] ?? p[camel] ?? '');
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'last_name', label: 'Last Name' },
  { value: 'first_name', label: 'First Name' },
  { value: 'date_of_birth', label: 'Date of Birth' },
  { value: 'created_at', label: 'Created' },
];

function formatDate(s: string) {
  return new Date(s).toLocaleDateString();
}

export function PatientList() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('last_name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [modalOpen, setModalOpen] = useState(false);
  const limit = 10;

  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data, isLoading, error } = usePatients({
    page,
    limit,
    search,
    sortBy,
    sortOrder,
  });

  const openCreateModal = () => setModalOpen(true);

  const handleModalSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['patients'] });
    queryClient.invalidateQueries({ queryKey: ['patientCount'] });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearch(searchInput.trim());
    setPage(1);
  };

  const toggleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
    setPage(1);
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortBy !== field) return null;
    return sortOrder === 'asc' ? (
      <ChevronUp className="h-4 w-4 inline" />
    ) : (
      <ChevronDown className="h-4 w-4 inline" />
    );
  };

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-red-700">
        Failed to load patients: {(error as Error).message}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-800">Patients</h2>
          <button
            type="button"
            onClick={openCreateModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 inline-flex items-center gap-2"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            Create
          </button>
        </div>
        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 caret-slate-900 placeholder:text-slate-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700"
          >
            Search
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-500">Loading...</div>
        ) : (
          <>
            <table className="w-full table-fixed">
              <colgroup>
                <col className="w-[25%]" />
                <col className="w-[25%]" />
                <col className="w-[25%]" />
                <col className="w-[25%]" />
              </colgroup>
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {SORT_OPTIONS.map(({ value, label }) => (
                    <th key={value} className="text-left">
                      <button
                        type="button"
                        onClick={() => toggleSort(value)}
                        className="px-4 py-3 text-sm font-medium text-slate-700 hover:text-slate-900 flex items-center gap-1"
                      >
                        {label}
                        <SortIcon field={value} />
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data?.items.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => navigate(`/patients/${p.id}`)}
                    className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                  >
                    <td className="px-4 py-3 text-slate-900">{getField(p as Record<string, unknown>, 'last_name', 'lastName')}</td>
                    <td className="px-4 py-3 text-slate-900">{getField(p as Record<string, unknown>, 'first_name', 'firstName')}</td>
                    <td className="px-4 py-3 text-slate-900">{formatDate(getField(p as Record<string, unknown>, 'date_of_birth', 'dateOfBirth'))}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(getField(p as Record<string, unknown>, 'created_at', 'createdAt'))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data && data.items.length === 0 && (
              <div className="p-8 text-center text-slate-500">No patients found.</div>
            )}
          </>
        )}
      </div>

      {data && data.pages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-600">
            Showing {(page - 1) * limit + 1}–{Math.min(page * limit, data.total)} of {data.total}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="p-2 rounded border border-slate-300 text-slate-700 disabled:opacity-50 hover:bg-slate-50 inline-flex items-center justify-center"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={2} />
            </button>
            <span className="px-3 py-1 text-sm text-slate-600">
              Page {page} of {data.pages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
              disabled={page >= data.pages}
              className="p-2 rounded border border-slate-300 text-slate-700 disabled:opacity-50 hover:bg-slate-50 inline-flex items-center justify-center"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={2} />
            </button>
          </div>
        </div>
      )}

      <PatientModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSuccess={handleModalSuccess}
      />
    </div>
  );
}
