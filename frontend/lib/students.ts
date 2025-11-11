import { api } from './api';

export type Student = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
  updatedAt?: string;
};

export const studentsApi = {
  list: () => api.get<Student[]>('/students'),
  get: (id: string) => api.get<Student>(`/students/${id}`),
  create: (payload: { name: string; email: string; password: string }) => api.post<Student, any>('/students', payload),
  update: (id: string, payload: Partial<{ name: string; email: string; password: string }>) => api.put<Student, any>(`/students/${id}`, payload),
  remove: (id: string) => api.delete<void>(`/students/${id}`),
};
