
import type {
  Difficulty,
  Evaluation,
  ExperienceLevel,
  InterviewMode,
  InterviewQuestion,
  Report,
  InterviewHistoryItem,
  InterviewDetails,
  InterviewReportDetails,
} from '../types/database';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

export interface BackendUser {
  id: number;
  email: string;
  created_at: string;
  is_active: boolean;
}

export interface BackendProfile {
  user_id: number;
  full_name: string;
  experience_level: ExperienceLevel;
  target_profession_id: number | null;
  total_points: number;
  completed_interviews: number;
  avg_score: number;
  updated_at: string;
}

export interface CompleteInterviewResponse extends Report {
  points_awarded: number;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem('access_token');

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));

    if (Array.isArray(err.detail)) {
      throw new Error(err.detail[0]?.msg || 'Ошибка проверки данных');
    }

    throw new Error(err.detail || `Ошибка сервера (${response.status})`);
  }

  return response.json();
}

export async function apiRegister(data: {
  email: string;
  password: string;
  full_name: string;
  experience_level: ExperienceLevel;
  target_profession_id?: number | null;
}): Promise<BackendUser> {
  return request<BackendUser>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function apiLogin(
  email: string,
  password: string
): Promise<string> {
  const data = await request<{ access_token: string }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  localStorage.setItem('access_token', data.access_token);

  return data.access_token;
}

export async function apiGetMe(): Promise<BackendUser> {
  return request<BackendUser>('/auth/me');
}

export async function apiGetProfile(): Promise<BackendProfile> {
  return request<BackendProfile>('/auth/profile');
}

export function apiLogout() {
  localStorage.removeItem('access_token');
}

export async function apiStartInterview(params: {
  profession_id: number | null;
  vacancy_id: number | null;
  difficulty: Difficulty;
  experience_level: ExperienceLevel;
  interview_mode: InterviewMode;
  question_count: number;
  question_source: 'DATABASE' | 'AI';
}): Promise<{ interview_id: number; questions: InterviewQuestion[] }> {
  return request('/interviews', {
    method: 'POST',
    body: JSON.stringify(params),
  });
}

export async function apiSubmitAnswer(
  questionId: number,
  answerText: string
): Promise<Evaluation> {
  return request(`/interviews/questions/${questionId}/answer`, {
    method: 'POST',
    body: JSON.stringify({ answer_text: answerText }),
  });
}

export async function apiCompleteInterview(
  interviewId: number
): Promise<CompleteInterviewResponse> {
  return request<CompleteInterviewResponse>(
    `/interviews/${interviewId}/complete`,
    {
      method: 'POST',
    }
  );
}

// История интервью
export async function apiGetInterviews(): Promise<InterviewHistoryItem[]> {
  return request<InterviewHistoryItem[]>('/interviews');
}

// Подробности интервью
export async function apiGetInterviewDetails(
  interviewId: number
): Promise<InterviewDetails> {
  return request<InterviewDetails>(`/interviews/${interviewId}`);
}

// Сохранённый отчёт
export async function apiGetInterviewReport(
  interviewId: number
): Promise<InterviewReportDetails> {
  return request<InterviewReportDetails>(
    `/interviews/${interviewId}/report`
  );
}
