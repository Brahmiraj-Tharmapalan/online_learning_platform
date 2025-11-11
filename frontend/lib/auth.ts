import { api } from './api';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'ADMIN';
};

export type AuthResponse = {
  user: User;
};

export const authApi = {
  register: (payload: { name: string; email: string; password: string }) =>
    api.post<AuthResponse>('/auth/register', payload),
  login: (payload: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', payload),
  me: async () => {
    const res = await api.get<AuthResponse>('/auth/me')
    if (!res?.user) {
      const refreshed = await api.post<{ ok: boolean }>('/auth/refresh')
      if (refreshed?.ok) {
        return api.get<AuthResponse>('/auth/me')
      }
    }
    return res
  },
  refresh: () => api.post<AuthResponse>('/auth/refresh'),
  logout: () => api.post<{ success: boolean }>('/auth/logout'),
};
