import { Link } from 'react-router-dom';
import { Award, Briefcase, CheckCircle2, Play, TrendingUp } from 'lucide-react';
import { MOCK_PROFESSIONS } from '../api/mockApi';
import type { PointTransaction, UserProfile, Vacancy } from '../types/database';

interface Props {
  user: UserProfile;
  vacancies: Vacancy[];
  transactions: PointTransaction[];
}

export function DashboardPage({ user, vacancies, transactions }: Props) {
  const profession = MOCK_PROFESSIONS.find((p) => p.id === user.target_profession_id);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Привет, {user.full_name}!</h1>
          <p className="text-slate-500 text-sm mt-1">
            Направление: <span className="font-medium text-slate-800">{profession?.name || 'Не выбрано'}</span> • Уровень: <span className="font-medium text-slate-800">{user.experience_level}</span>
          </p>
        </div>
        <Link
          to="/interview"
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-3 rounded-xl font-medium inline-flex items-center justify-center gap-2 transition"
        >
          <Play className="w-4 h-4" />
          Начать собеседование
        </Link>
      </div>

      {/* Карточки статистики (аналог get_user_interview_stats) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Баланс баллов</p>
            <p className="text-2xl font-bold">{user.total_points}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Пройдено интервью</p>
            <p className="text-2xl font-bold">{user.completed_interviews}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500">Средний балл</p>
            <p className="text-2xl font-bold">{user.avg_score} / 10</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Мои вакансии */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-600" />
              Мои вакансии ({vacancies.length})
            </h2>
            <Link to="/vacancies" className="text-sm text-indigo-600 hover:underline">
              Все вакансии →
            </Link>
          </div>
          <div className="space-y-3">
            {vacancies.slice(0, 3).map((v) => (
              <div key={v.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="font-semibold text-sm">{v.title}</p>
                <p className="text-xs text-slate-500">{v.company_name || 'Компания не указана'} • {v.source_type}</p>
              </div>
            ))}
          </div>
        </div>

        {/* История баллов (point_transactions) */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-lg">История начисления баллов</h2>
          <div className="space-y-2.5">
            {transactions.slice(0, 4).map((t) => (
              <div key={t.id} className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0">
                <div>
                  <p className="font-medium text-slate-800">{t.reason}</p>
                  <p className="text-xs text-slate-400">{t.created_at}</p>
                </div>
                <span className="font-bold text-emerald-600">+{t.points}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
