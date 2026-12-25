import type { UserProfile } from '../types/database';

const API_URL = 'http://127.0.0.1:8000';

interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  experience_level: 'JUNIOR' | 'MIDDLE' | 'SENIOR';
}

export interface AuthUser {
  id: number;
  email: string;
  created_at: string;
  is_active: boolean;
}

interface TokenResponse {
  access_token: string;
  token_type: string;
}

interface ProfileResponse {
  user_id: number;
  full_name: string;
  experience_level: 'JUNIOR' | 'MIDDLE' | 'SENIOR';
  target_profession_id: number | null;
  total_points: number;
  completed_interviews: number;
  avg_score: number;
  updated_at: string;
}

async function apiRequest<T>(path: string, data: object): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = result?.detail ?? `Ошибка сервера: ${response.status}`;

    throw new Error(
      typeof message === 'string' ? message : JSON.stringify(message)
    );
  }

  return result as T;
}

export function registerUser(data: RegisterData): Promise<AuthUser> {
  return apiRequest<AuthUser>('/auth/register', data);
}

export function loginUser(
  email: string,
  password: string
): Promise<TokenResponse> {
  return apiRequest<TokenResponse>('/auth/login', { email, password });
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const response = await fetch(`${API_URL}/auth/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = result?.detail ?? `Ошибка сервера: ${response.status}`;
    throw new Error(
      typeof message === 'string' ? message : JSON.stringify(message)
    );
  }

  return result as AuthUser;
}

export async function getCurrentProfile(
  token: string
): Promise<UserProfile> {
  const response = await fetch(`${API_URL}/auth/profile`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    const message = result?.detail ?? `Ошибка сервера: ${response.status}`;

    throw new Error(
      typeof message === 'string' ? message : JSON.stringify(message)
    );
  }

  const profile = result as ProfileResponse;

  return {
    user_id: profile.user_id,
    email: '',
    full_name: profile.full_name,
    experience_level: profile.experience_level,
    target_profession_id: profile.target_profession_id,
    total_points: profile.total_points,
    skills: [],
    completed_interviews: profile.completed_interviews,
    avg_score: profile.avg_score,
  };
}
