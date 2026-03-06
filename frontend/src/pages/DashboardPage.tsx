import { useQuery } from '@tanstack/react-query';
import { fetchPatientCount } from '../services/patients';

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['patientCount'],
    queryFn: fetchPatientCount,
  });

  const byStatus = data?.by_status ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-slate-800">
        Welcome to Natedogg's Healthcare System
      </h2>
      {isLoading ? (
        <p className="text-slate-600">Loading...</p>
      ) : error ? (
        <p className="text-red-600">Failed to load patient count</p>
      ) : (
        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden max-w-md">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-700">Status</th>
                <th className="text-right px-4 py-3 text-sm font-medium text-slate-700">Count</th>
              </tr>
            </thead>
            <tbody>
              {byStatus.map((row) => (
                <tr key={row.status} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 text-slate-800">{row.status}</td>
                  <td className="px-4 py-3 text-slate-800 text-right">{row.count}</td>
                </tr>
              ))}
              <tr className="bg-slate-50 border-t-2 border-slate-200">
                <td className="px-4 py-3 text-sm font-semibold text-slate-800">Total</td>
                <td className="px-4 py-3 text-sm font-semibold text-slate-800 text-right">{total}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
