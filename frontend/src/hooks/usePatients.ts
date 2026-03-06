import { useQuery } from '@tanstack/react-query';
import { fetchPatients } from '../services/patients';
import type { SortField, SortOrder } from '../types/patient';

export function usePatients(params: {
  page: number;
  limit: number;
  search: string;
  sortBy: SortField;
  sortOrder: SortOrder;
}) {
  return useQuery({
    queryKey: ['patients', params],
    queryFn: () =>
      fetchPatients({
        page: params.page,
        limit: params.limit,
        search: params.search || undefined,
        sort_by: params.sortBy,
        sort_order: params.sortOrder,
      }),
  });
}
