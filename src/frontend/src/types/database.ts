
export type ExperienceLevel = 'JUNIOR' | 'MIDDLE' | 'SENIOR';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type InterviewMode = 'HARD' | 'SOFT' | 'MIXED';

export interface Profession {
  id: number;
  name: string;
  description: string;
}

export interface Vacancy {
  id: number;
  title: string;
  company_name: string | null;
  source_type: 'HH' | 'MANUAL';
  source_url?: string | null;
  description: string;
}

export interface PointTransaction {
  id: number;
  points: number;
  reason: string;
  created_at: string;
}

export interface UserProfile {
  user_id: number;
  email: string;
  full_name: string;
  experience_level: ExperienceLevel;
  target_profession_id: number | null;
  total_points: number;
  skills: string[];
  completed_interviews: number;
  avg_score: number;
}

export interface Evaluation {
  score: number;
  correctness: number;
  completeness: number;
  clarity: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
}

export interface InterviewQuestion {
  id: number;
  question_order: number;
  question_text: string;
  question_type: 'HARD' | 'SOFT';
  answer_text?: string;
  evaluation?: Evaluation;
}

// Интервью в истории пользователя.
export interface InterviewHistoryItem {
  id: number;
  profession_id: number | null;
  profession_name: string | null;
  vacancy_id: number | null;
  vacancy_title: string | null;
  difficulty: Difficulty;
  experience_level: ExperienceLevel;
  interview_mode: InterviewMode;
  status: 'CREATED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  started_at: string;
  completed_at: string | null;
  overall_score: number | null;
}

// Оценка ответа из сохранённой истории.
export interface InterviewEvaluationDetails extends Evaluation {
  model_name: string | null;
  evaluation_created_at: string | null;
}

// Подробности одного вопроса из истории интервью.
export interface InterviewQuestionDetails {
  id: number;
  question_order: number;
  question_text: string;
  question_type: 'HARD' | 'SOFT';
  answer_text: string | null;
  answered_at: string | null;
  score: number | null;
  correctness: number | null;
  completeness: number | null;
  clarity: number | null;
  feedback: string | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  model_name: string | null;
  evaluation_created_at: string | null;
}

// Полная информация об интервью.
export interface InterviewDetails {
  interview: Omit<InterviewHistoryItem, 'overall_score'>;
  questions: InterviewQuestionDetails[];
}

// Итоговый отчёт.
export interface Report {
  id?: number;
  interview_id?: number;
  overall_score: number;
  summary: string;
  recommendations: string[];
  points_awarded?: number;
  created_at?: string;
}

// Сохранённый отчёт с историей оценок.
export interface InterviewReportDetails extends Report {
  id: number;
  interview_id: number;
  created_at: string;
}

export const MOCK_PROFESSIONS: Profession[] = [
  {
    id: 1,
    name: 'Backend Developer',
    description: 'Server-side development, APIs, databases, microservices',
  },
  {
    id: 2,
    name: 'Frontend Developer',
    description: 'Client-side development, UI/UX, browser technologies',
  },
  {
    id: 3,
    name: 'Data Analyst',
    description: 'Data analysis, visualization, statistics, SQL',
  },
  {
    id: 4,
    name: 'DevOps Engineer',
    description: 'Infrastructure, CI/CD, cloud, monitoring',
  },
  {
    id: 5,
    name: 'Fullstack Developer',
    description: 'Full web development: both client and server side',
  },
];

export const ALL_SKILLS: string[] = [
  'Python',
  'FastAPI',
  'Django',
  'PostgreSQL',
  'Docker',
  'REST API',
  'Git',
  'JavaScript',
  'React',
  'TypeScript',
  'HTML/CSS',
  'SQL',
  'pandas',
  'Linux',
  'Communication',
  'Teamwork',
  'Problem Solving',
  'Time Management',
];

export const INITIAL_VACANCIES: Vacancy[] = [
  {
    id: 1,
    title: 'Junior Python Developer',
    company_name: 'TechCorp',
    source_type: 'MANUAL',
    description:
      'Requirements: Python, FastAPI, PostgreSQL, Docker, REST API, Git. Nice to have: Redis, Celery.',
  },
];

export const INITIAL_TRANSACTIONS: PointTransaction[] = [
  {
    id: 1,
    points: 10,
    reason: 'DAILY_LOGIN',
    created_at: 'Сегодня, 10:00',
  },
];

export const INITIAL_USER: UserProfile = {
  user_id: 1,
  email: 'alice@example.com',
  full_name: 'Alice Johnson',
  experience_level: 'JUNIOR',
  target_profession_id: 1,
  total_points: 10,
  skills: ['Python', 'FastAPI', 'PostgreSQL', 'Docker', 'Git'],
  completed_interviews: 2,
  avg_score: 7.8,
};

const QUESTION_BANK: InterviewQuestion[] = [
  {
    id: 101,
    question_order: 1,
    question_text:
      'What is the difference between a list and a tuple in Python?',
    question_type: 'HARD',
  },
  {
    id: 102,
    question_order: 2,
    question_text:
      'Explain the concept of dependency injection in FastAPI.',
    question_type: 'HARD',
  },
  {
    id: 103,
    question_order: 3,
    question_text:
      'Describe a situation when you had a conflict with a team member. How did you resolve it?',
    question_type: 'SOFT',
  },
];

export async function createInterview(params: {
  profession_id: number | null;
  vacancy_id: number | null;
  difficulty: Difficulty;
  experience_level: ExperienceLevel;
  interview_mode: InterviewMode;
  question_count: number;
}): Promise<InterviewQuestion[]> {
  await new Promise((r) => setTimeout(r, 400));

  return QUESTION_BANK.slice(0, params.question_count).map((q, idx) => ({
    ...q,
    question_order: idx + 1,
  }));
}

export async function submitAndEvaluateAnswer(
  _questionId: number,
  answerText: string
): Promise<Evaluation> {
  await new Promise((r) => setTimeout(r, 800));

  const isDetailed = answerText.trim().length > 40;

  return {
    score: isDetailed ? 8.5 : 6.0,
    correctness: isDetailed ? 9.0 : 7.0,
    completeness: isDetailed ? 8.0 : 5.0,
    clarity: 8.5,
    feedback: isDetailed
      ? 'Хороший, структурированный ответ. Основные концепции раскрыты верно.'
      : 'Базовое понимание есть, но ответ слишком краткий. Стоит добавить практические примеры.',
    strengths: ['Чёткая формулировка', 'Понимание базовых принципов'],
    weaknesses: isDetailed
      ? ['Можно упомянуть граничные случаи (edge cases)']
      : ['Недостаточно глубины', 'Отсутствуют примеры из практики'],
  };
}

export async function completeInterview(
  questions: InterviewQuestion[]
): Promise<Report> {
  await new Promise((r) => setTimeout(r, 400));

  const scores = questions.map((q) => q.evaluation?.score || 0);
  const avg = Number(
    (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
  );

  let bonus = 0;

  if (avg >= 9) bonus = 30;
  else if (avg >= 7) bonus = 15;
  else if (avg >= 5) bonus = 5;

  return {
    overall_score: avg,
    summary: `Interview completed. Score: ${avg}/10. Evaluated: ${questions.length}/${questions.length} questions.`,
    recommendations: Array.from(
      new Set(questions.flatMap((q) => q.evaluation?.weaknesses || []))
    ),
    points_awarded: 50 + bonus,
  };
}
