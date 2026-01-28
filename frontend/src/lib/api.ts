import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type {
  AuthResponse,
  LoginCredentials,
  RegisterData,
  Quote,
  CreateQuoteData,
  AdminQuote,
  ApiError,
} from '@/types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Create axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Token management (client-side only)
const TOKEN_KEY = 'accessToken';

export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};

export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
};

export const removeToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
};

// Request interceptor - attach token to requests
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    // Handle 401 - unauthorized (token expired or invalid)
    if (error.response?.status === 401) {
      removeToken();
      // Only redirect on client-side
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    return response.data;
  },

  getProfile: async (): Promise<AuthResponse['user']> => {
    const response = await api.get<AuthResponse['user']>('/auth/profile');
    return response.data;
  },
};

// Quotes API
export const quotesApi = {
  create: async (data: CreateQuoteData): Promise<Quote> => {
    const response = await api.post<Quote>('/quotes', data);
    return response.data;
  },

  getAll: async (): Promise<Quote[]> => {
    const response = await api.get<Quote[]>('/quotes');
    return response.data;
  },

  getById: async (id: string): Promise<Quote> => {
    const response = await api.get<Quote>(`/quotes/${id}`);
    return response.data;
  },
};

// Admin Quotes API
export const adminQuotesApi = {
  getAll: async (search?: string): Promise<AdminQuote[]> => {
    const params = search ? { search } : {};
    const response = await api.get<AdminQuote[]>('/admin/quotes', { params });
    return response.data;
  },

  getById: async (id: string): Promise<AdminQuote> => {
    const response = await api.get<AdminQuote>(`/admin/quotes/${id}`);
    return response.data;
  },
};

// Health check
export const healthApi = {
  check: async (): Promise<{ status: string; timestamp: string; database: string }> => {
    const response = await api.get('/health');
    return response.data;
  },
};
