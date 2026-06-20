import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import http from './http';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const useRecords = (params) =>
  useQuery({ queryKey: ['records', params], queryFn: () => http.get('/records', { params }) });

export function useRecordMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: ['records'] });

  const create = useMutation({
    mutationFn: (payload) => http.post('/records', payload),
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: ({ id, ...payload }) => http.put(`/records/${id}`, payload),
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: (id) => http.delete(`/records/${id}`),
    onSuccess: invalidate,
  });

  return { create, update, remove };
}

export const exportUrl = (format, { id, location } = {}) => {
  const params = new URLSearchParams();
  if (id) params.set('id', id);
  if (location) params.set('location', location);
  const qs = params.toString();
  return `${BASE_URL}/records/export/${format}${qs ? `?${qs}` : ''}`;
};
