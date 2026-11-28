import axios from 'axios';
import { supabase } from './supabase';

const baseURL =
  import.meta.env.VITE_API_BASE_URL?.trim() ||
  (import.meta.env.PROD ? '/api' : 'http://localhost:4000/api');

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let onUnauthorizedCallback: (() => void) | null = null;

export function registerUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorizedCallback = handler;
}

apiClient.interceptors.request.use(async (config) => {
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      onUnauthorizedCallback?.();
    }
    return Promise.reject(error);
  }
);

export function extractApiErrorMessage(err: unknown, fallback = 'Request failed'): string {
  if (axios.isAxiosError(err)) {
    const payload = err.response?.data as
      | { error?: { message?: string }; message?: string }
      | undefined;
    if (payload?.error?.message) return payload.error.message;
    if (payload?.message) return payload.message;
    if (!err.response) {
      return 'Cannot reach the TaskFlow backend API. Make sure the backend server is running.';
    }
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}
