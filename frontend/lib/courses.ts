import { api } from './api';

export type Course = {
  id: string;
  title: string;
  description: string;
  instructor: string;
  startDate?: string | null;
  endDate?: string | null;
  capacity?: number | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export const coursesApi = {
  list: () => api.get<Course[]>('/courses'),
  get: (id: string) => api.get<Course>(`/courses/${id}`),
  create: (payload: Partial<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>> & { title: string; description: string; instructor: string }) =>
    api.post<Course, any>('/courses', payload),
  update: (id: string, payload: Partial<Omit<Course, 'id' | 'createdAt' | 'updatedAt'>>) =>
    api.put<Course, any>(`/courses/${id}`, payload),
  remove: (id: string) => api.delete<void>(`/courses/${id}`),
};
