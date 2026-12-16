import axios from 'axios';

// The ONE place that knows where the backend lives.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
});

// Attach the login token to every request automatically.
api.interceptors.request.use((cfg) => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

// If the token is rejected, send the student back to login.
api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (localStorage.getItem('token') && [401, 403].includes(e.response?.status)) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(e);
  }
);

export const errorText = (e: any): string => e?.response?.data?.error ?? 'Cannot reach the server. Is the backend running?';

export interface Subject { id: number; name: string }
export interface FileItem {
  id: number; name: string; category: string; size: number;
  subjectId: number | null; subjectName: string | null; uploadedAt: string; textExtracted: boolean;
}
