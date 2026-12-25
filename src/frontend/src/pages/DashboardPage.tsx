
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Briefcase,
  ReceiptText,
  CalendarCheck,
  GraduationCap,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
} from 'lucide-react';

import { MOCK_PROFESSIONS } from '../api/mockApi';

import {
  apiGetInterviews,
  apiGetInterviewDetails,
  apiGetInterviewReport,
} from '../api/realApi';

import type {
  PointTransaction,
  UserProfile,
  Vacancy,
  InterviewHistoryItem,
  InterviewDetails,
  InterviewReportDetails,
} from '../types/database';


interface Props {
  user: UserProfile;
  vacancies: Vacancy[];
  transactions: PointTransaction[];
}


function getTransactionTitle(reason: string): string {
  const titles: Record<string, string> = {
    DAILY_LOGIN: 'Ежедневный вход',
    INTERVIEW_COMPLETED: 'Прохождение интервью',
  };

  return titles[reason] ?? reason;
}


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


function getInterviewStatus(status: string): string {
  const statuses: Record<string, string> = {
    CREATED: 'Создано',
    IN_PROGRESS: 'В процессе',
    COMPLETED: 'Завершено',
    CANCELLED: 'Отменено',
  };

  return statuses[status] ?? status;
}


function getInterviewDate(date: string | null): string {
  if (!date) {
    return 'Не указана';
  }

  return getTransactionDate(date);
}


export function DashboardPage({
  user,
  vacancies,
  transactions,
}: Props) {
  const profession = MOCK_PROFESSIONS.find(
    (p) => p.id === user.target_profession_id
  );

  // История интервью.
  const [interviews, setInterviews] = useState<InterviewHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState('');

  // Выбранное интервью.
  const [selectedInterviewId, setSelectedInterviewId] = useState<number | null>(null);

  // Подробности выбранного интервью.
  const [interviewDetails, setInterviewDetails] = useState<InterviewDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  // Итоговый отчёт.
  const [interviewReport, setInterviewReport] = useState<InterviewReportDetails | null>(null);
  const [reportError, setReportError] = useState('');

  // Загружаем историю при открытии личного кабинета.
  useEffect(() => {
    let isMounted = true;

    async function loadInterviews() {
      try {
        setHistoryLoading(true);
        setHistoryError('');

        const data = await apiGetInterviews();

        if (isMounted) {
          setInterviews(data);
        }
      } catch (error) {
        if (isMounted) {
          setHistoryError(
            error instanceof Error
              ? error.message
              : 'Не удалось загрузить историю собеседований'
          );
        }
      } finally {
        if (isMounted) {
          setHistoryLoading(false);
        }
      }
    }

    loadInterviews();

    return () => {
      isMounted = false;
    };
  }, []);

  // Открываем подробности интервью и его итоговый отчёт.
  async function handleInterviewClick(interview: InterviewHistoryItem) {
    if (selectedInterviewId === interview.id) {
      setSelectedInterviewId(null);
      setInterviewDetails(null);
      setInterviewReport(null);
      setDetailsError('');
      setReportError('');
      return;
    }

    setSelectedInterviewId(interview.id);
    setInterviewDetails(null);
    setInterviewReport(null);
    setDetailsError('');
    setReportError('');

    try {
      setDetailsLoading(true);

      const details = await apiGetInterviewDetails(interview.id);
      setInterviewDetails(details);

      if (interview.status === 'COMPLETED') {
        try {
          const report = await apiGetInterviewReport(interview.id);
          setInterviewReport(report);
        } catch (error) {
          setReportError(
            error instanceof Error
              ? error.message
              : 'Не удалось загрузить итоговый отчёт'
          );
        }
      }
    } catch (error) {
      setDetailsError(
        error instanceof Error
          ? error.message
          : 'Не удалось загрузить подробности интервью'
      );
    } finally {
      setDetailsLoading(false);
    }
  }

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

        {/* Свойства пользователя */}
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


      {/* История собеседований */}
      <div className="space-y-4">

        <div className="flex items-center justify-between border-b border-line pb-2">
          <h2 className="font-semibold text-base text-ink flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-accent" />
            История собеседований ({interviews.length})
          </h2>
        </div>

        {historyLoading ? (
          <div className="py-8 text-center text-sm text-muted">
            Загружаем историю собеседований...
          </div>
        ) : historyError ? (
          <div className="py-6 text-center text-sm text-rose">
            {historyError}
          </div>
        ) : interviews.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted">
            <GraduationCap className="w-8 h-8 mx-auto mb-2 opacity-40" />

            <p>
              Пока собеседований нет.
            </p>

            <p className="text-xs mt-1">
              Пройди первое собеседование, чтобы здесь появилась история.
            </p>
          </div>
        ) : (
          <div className="space-y-3">

            {interviews.map((interview) => {
              const isSelected = selectedInterviewId === interview.id;

              const interviewTitle =
                interview.profession_name ||
                interview.vacancy_title ||
                'Собеседование';

              return (
                <div
                  key={interview.id}
                  className="rounded-card bg-panel border border-line shadow-card overflow-hidden"
                >

                  {/* Карточка интервью */}
                  <button
                    type="button"
                    onClick={() => handleInterviewClick(interview)}
                    className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-accent-soft/30 transition"
                  >

                    <div className="min-w-0 space-y-1">

                      <p className="font-semibold text-sm text-ink">
                        {interviewTitle}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">

                        <span>
                          {interview.experience_level}
                        </span>

                        <span>•</span>

                        <span>
                          {interview.difficulty}
                        </span>

                        <span>•</span>

                        <span>
                          {interview.interview_mode}
                        </span>

                      </div>

                      <p className="text-xs text-muted flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {getInterviewDate(interview.started_at)}
                      </p>

                    </div>


                    <div className="flex items-center gap-3 shrink-0">

                      <div className="text-right">
                        <span className="block text-xs text-muted">
                          {getInterviewStatus(interview.status)}
                        </span>

                        <span className="block font-bold text-accent mt-1">
                          {interview.overall_score !== null
                            ? `${Number(interview.overall_score).toFixed(1)} / 10`
                            : '—'}
                        </span>
                      </div>

                      {isSelected ? (
                        <ChevronUp className="w-5 h-5 text-muted" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-muted" />
                      )}

                    </div>

                  </button>


                  {/* Подробности интервью */}
                  {isSelected && (
                    <div className="border-t border-line p-4 space-y-5">

                      {detailsLoading ? (
                        <p className="text-sm text-muted text-center py-4">
                          Загружаем подробности...
                        </p>
                      ) : detailsError ? (
                        <p className="text-sm text-rose">
                          {detailsError}
                        </p>
                      ) : interviewDetails ? (
                        <>

                          {/* Вопросы и ответы */}
                          <div className="space-y-4">

                            <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
                              <FileText className="w-4 h-4 text-accent" />
                              Вопросы и ответы
                            </h3>

                            {interviewDetails.questions.length > 0 ? (
                              interviewDetails.questions.map((question, index) => (
                                <div
                                  key={question.id}
                                  className="rounded-lg border border-line p-3 space-y-3"
                                >

                                  <div className="flex items-start justify-between gap-3">
                                    <p className="text-sm font-medium text-ink">
                                      {index + 1}. {question.question_text}
                                    </p>

                                    <span className="text-xs text-muted shrink-0">
                                      {question.question_type}
                                    </span>
                                  </div>


                                  <div className="space-y-1">
                                    <p className="text-xs font-semibold text-muted">
                                      Ответ пользователя
                                    </p>

                                    <p className="text-sm text-ink whitespace-pre-wrap">
                                      {question.answer_text || 'Ответ отсутствует'}
                                    </p>
                                  </div>


                                  {question.score !== null && (
                                    <div className="border-t border-line pt-3 space-y-2">

                                      <p className="text-sm font-semibold text-accent">
                                        Оценка: {Number(question.score).toFixed(1)} / 10
                                      </p>

                                      <div className="grid grid-cols-3 gap-2 text-xs text-muted">
                                        <p>
                                          Правильность: {question.correctness ?? '—'}
                                        </p>

                                        <p>
                                          Полнота: {question.completeness ?? '—'}
                                        </p>

                                        <p>
                                          Ясность: {question.clarity ?? '—'}
                                        </p>
                                      </div>

                                      {question.feedback && (
                                        <div>
                                          <p className="text-xs font-semibold text-muted mb-1">
                                            Комментарий AI
                                          </p>

                                          <p className="text-sm text-ink">
                                            {question.feedback}
                                          </p>
                                        </div>
                                      )}

                                      {question.strengths && question.strengths.length > 0 && (
                                        <div>
                                          <p className="text-xs font-semibold text-accent mb-1">
                                            Сильные стороны
                                          </p>

                                          <ul className="list-disc pl-5 text-sm text-ink">
                                            {question.strengths.map((item, i) => (
                                              <li key={i}>{item}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                      {question.weaknesses && question.weaknesses.length > 0 && (
                                        <div>
                                          <p className="text-xs font-semibold text-rose mb-1">
                                            Что улучшить
                                          </p>

                                          <ul className="list-disc pl-5 text-sm text-ink">
                                            {question.weaknesses.map((item, i) => (
                                              <li key={i}>{item}</li>
                                            ))}
                                          </ul>
                                        </div>
                                      )}

                                    </div>
                                  )}

                                </div>
                              ))
                            ) : (
                              <p className="text-sm text-muted">
                                Вопросы не найдены.
                              </p>
                            )}

                          </div>


                          {/* Итоговый отчёт */}
                          {interview.status === 'COMPLETED' && (
                            <div className="border-t border-line pt-4 space-y-3">

                              <h3 className="font-semibold text-sm text-ink flex items-center gap-2">
                                <BarChart3 className="w-4 h-4 text-accent" />
                                Итоговый отчёт
                              </h3>

                              {reportError ? (
                                <p className="text-sm text-rose">
                                  {reportError}
                                </p>
                              ) : interviewReport ? (
                                <div className="space-y-3">

                                  <div>
                                    <p className="text-xs text-muted">
                                      Итоговый балл
                                    </p>

                                    <p className="text-2xl font-bold text-accent">
                                      {Number(interviewReport.overall_score).toFixed(1)} / 10
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-xs font-semibold text-muted mb-1">
                                      Общий результат
                                    </p>

                                    <p className="text-sm text-ink whitespace-pre-wrap">
                                      {interviewReport.summary}
                                    </p>
                                  </div>

                                  <div>
                                    <p className="text-xs font-semibold text-muted mb-1">
                                      Рекомендации
                                    </p>

                                    {interviewReport.recommendations?.length > 0 ? (
                                      <ul className="list-disc pl-5 text-sm text-ink space-y-1">
                                        {interviewReport.recommendations.map((item, i) => (
                                          <li key={i}>{item}</li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <p className="text-sm text-muted">
                                        Рекомендаций пока нет.
                                      </p>
                                    )}
                                  </div>

                                </div>
                              ) : (
                                <p className="text-sm text-muted">
                                  Итоговый отчёт пока недоступен.
                                </p>
                              )}

                            </div>
                          )}

                        </>
                      ) : null}

                    </div>
                  )}

                </div>
              );
            })}

          </div>
        )}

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
