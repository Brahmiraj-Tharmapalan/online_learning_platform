import { api } from './api';

export type Enrollment = {
  id: string;
  userId: string;
  courseId: string;
  status: 'ENROLLED' | 'COMPLETED' | 'CANCELLED';
  enrolledAt: string;
  course?: { id: string; title: string; instructor: string };
  user?: { id: string; name: string; email: string };
};

export const enrollmentsApi = {
  create: (payload: { courseId: string; userId?: string; status?: 'ENROLLED' | 'COMPLETED' | 'CANCELLED' }) =>
    api.post<Enrollment, any>('/enrollments', payload),
  my: () => api.get<Enrollment[]>('/enrollments/me'),
  list: () => api.get<Enrollment[]>('/enrollments'),
  get: (id: string) => api.get<Enrollment>(`/enrollments/${id}`),
  update: (id: string, payload: { status?: 'ENROLLED' | 'COMPLETED' | 'CANCELLED' }) =>
    api.put<Enrollment, any>(`/enrollments/${id}`, payload),
  remove: (id: string) => api.delete<void>(`/enrollments/${id}`),
};
