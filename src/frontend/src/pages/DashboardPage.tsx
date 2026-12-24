
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  ReceiptText,
  CalendarCheck,
  GraduationCap,
} from 'lucide-react';

import { MOCK_PROFESSIONS } from '../api/mockApi';

import type {
  PointTransaction,
  UserProfile,
  Vacancy,
} from '../types/database';


interface Props {
  user: UserProfile;
  vacancies: Vacancy[];
  transactions: PointTransaction[];
}


// Преобразуем код операции в понятное название.
function getTransactionTitle(reason: string): string {
  const titles: Record<string, string> = {
    DAILY_LOGIN: 'Ежедневный вход',
    INTERVIEW_COMPLETED: 'Прохождение интервью',
  };

  return titles[reason] ?? reason;
}


// Выбираем иконку в зависимости от типа операции.
function getTransactionIcon(reason: string) {
  switch (reason) {
    case 'DAILY_LOGIN':
      return CalendarCheck;

    case 'INTERVIEW_COMPLETED':
      return GraduationCap;

    default:
      return ReceiptText;
  }
}


// Преобразуем дату из базы данных в привычный формат.
function getTransactionDate(date: string): string {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}


export function DashboardPage({
  user,
  vacancies,
  transactions,
}: Props) {
  const profession = MOCK_PROFESSIONS.find(
    (p) => p.id === user.target_profession_id
  );

  return (
    <div className="max-w-3xl mx-auto px-8 py-12 space-y-10">

      {/* Заголовок */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <BarChart3 className="w-5 h-5" />
          </span>

          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            Личный кабинет
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-ink">
            {user.full_name}
          </h1>

          <Link
            to="/interview"
            className="bg-accent hover:opacity-90 text-white px-4 py-1.5 rounded-md text-sm font-medium transition"
          >
            + Новое собеседование
          </Link>
        </div>

        {/* Свойства */}
        <div className="text-sm space-y-2 pt-2 border-t border-line">

          <div className="flex items-center">
            <span className="w-40 text-muted">
              Направление
            </span>

            <span className="px-2 py-0.5 rounded-full bg-white/70 border border-line text-ink font-medium">
              {profession?.name || 'Не выбрано'}
            </span>
          </div>

          <div className="flex items-center">
            <span className="w-40 text-muted">
              Уровень
            </span>

            <span className="px-2 py-0.5 rounded-full bg-accent-soft text-accent font-medium text-xs">
              {user.experience_level}
            </span>
          </div>

          <div className="flex items-center">
            <span className="w-40 text-muted">
              Навыки
            </span>

            <div className="flex flex-wrap gap-1.5">
              {user.skills.length > 0 ? (
                user.skills.map((s) => (
                  <span
                    key={s}
                    className="px-2 py-0.5 rounded-full bg-rose-soft text-ink text-xs"
                  >
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-muted text-xs">
                  Не указаны
                </span>
              )}
            </div>
          </div>

        </div>
      </div>


      {/* Сводка */}
      <div className="grid grid-cols-3 gap-4">

        <div className="relative p-5 rounded-card bg-panel border border-line shadow-card">
          <div className="pointer-events-none absolute inset-1.5 rounded-[0.55rem] border border-line/60" />

          <div className="relative">
            <p className="text-xs uppercase tracking-wider text-muted">
              Баланс баллов
            </p>

            <p className="text-2xl font-bold mt-1 text-accent">
              {user.total_points}
            </p>
          </div>
        </div>


        <div className="relative p-5 rounded-card bg-panel border border-line shadow-card">
          <div className="pointer-events-none absolute inset-1.5 rounded-[0.55rem] border border-line/60" />

          <div className="relative">
            <p className="text-xs uppercase tracking-wider text-muted">
              Пройдено интервью
            </p>

            <p className="text-2xl font-bold mt-1 text-ink">
              {user.completed_interviews}
            </p>
          </div>
        </div>


        <div className="relative p-5 rounded-card bg-panel border border-line shadow-card">
          <div className="pointer-events-none absolute inset-1.5 rounded-[0.55rem] border border-line/60" />

          <div className="relative">
            <p className="text-xs uppercase tracking-wider text-muted">
              Средний балл
            </p>

            <p className="text-2xl font-bold mt-1 text-rose">
              {user.avg_score}

              <span className="text-sm text-muted font-medium">
                {' '}/ 10
              </span>
            </p>
          </div>
        </div>

      </div>


      {/* Вакансии */}
      <div className="space-y-3">

        <div className="flex items-center justify-between border-b border-line pb-2">
          <h2 className="font-semibold text-base text-ink flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-accent" />
            Мои вакансии ({vacancies.length})
          </h2>

          <Link
            to="/vacancies"
            className="text-xs text-muted hover:text-ink"
          >
            Открыть все →
          </Link>
        </div>

        <div className="divide-y divide-line">
          {vacancies.slice(0, 3).map((v) => (
            <div
              key={v.id}
              className="py-2.5 flex items-center justify-between text-sm"
            >
              <div>
                <span className="font-medium text-ink">
                  {v.title}
                </span>

                {v.company_name && (
                  <span className="text-muted ml-2">
                    • {v.company_name}
                  </span>
                )}
              </div>

              <span className="text-xs px-2 py-0.5 rounded-full bg-white/70 border border-line text-muted">
                {v.source_type}
              </span>
            </div>
          ))}
        </div>

      </div>


      {/* История начислений */}
      <div className="space-y-3">

        <div className="flex items-center justify-between border-b border-line pb-2">
          <h2 className="font-semibold text-base text-ink flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-accent" />
            История начислений
          </h2>

          <span className="text-xs text-muted">
            Последние операции
          </span>
        </div>


        {transactions.length > 0 ? (
          <div className="divide-y divide-line">

            {transactions.slice(0, 10).map((t) => {
              const Icon = getTransactionIcon(t.reason);

              return (
                <div
                  key={t.id}
                  className="py-3 flex items-center justify-between gap-3"
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <span className="w-10 h-10 shrink-0 rounded-full bg-accent-soft flex items-center justify-center text-accent">
                      <Icon className="w-5 h-5" />
                    </span>

                    <div className="min-w-0">
                      <p className="font-medium text-sm text-ink">
                        {getTransactionTitle(t.reason)}
                      </p>

                      <p className="text-xs text-muted mt-0.5">
                        {getTransactionDate(t.created_at)}
                      </p>
                    </div>

                  </div>


                  <span
                    className={`font-semibold text-sm shrink-0 ${
                      t.points >= 0
                        ? 'text-accent'
                        : 'text-rose'
                    }`}
                  >
                    {t.points > 0 ? '+' : ''}
                    {t.points}
                  </span>

                </div>
              );
            })}

          </div>
        ) : (
          <div className="py-8 text-center text-sm text-muted">
            <ReceiptText className="w-8 h-8 mx-auto mb-2 opacity-40" />

            <p>
              Пока операций нет.
            </p>

            <p className="text-xs mt-1">
              Заходи каждый день и получай баллы!
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
