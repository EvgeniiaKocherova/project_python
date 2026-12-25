
import { SlidersHorizontal } from 'lucide-react';
import { INITIAL_VACANCIES, MOCK_PROFESSIONS } from '../api/mockApi';
import type {
  Difficulty,
  ExperienceLevel,
  InterviewMode,
} from '../types/database';

interface Props {
  sourceType: 'PROFESSION' | 'VACANCY';
  setSourceType: (v: 'PROFESSION' | 'VACANCY') => void;

  questionSource: 'DATABASE' | 'AI';
  setQuestionSource: (v: 'DATABASE' | 'AI') => void;

  professionId: number;
  setProfessionId: (v: number) => void;

  vacancyId: number;
  setVacancyId: (v: number) => void;

  difficulty: Difficulty;
  setDifficulty: (v: Difficulty) => void;

  experienceLevel: ExperienceLevel;
  setExperienceLevel: (v: ExperienceLevel) => void;

  mode: InterviewMode;
  setMode: (v: InterviewMode) => void;

  questionCount: number;
  setQuestionCount: (v: number) => void;

  loading: boolean;
  onStart: () => void;
}

export function SetupScreen(p: Props) {
  return (
    <div className="py-10 space-y-8">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <SlidersHorizontal className="w-5 h-5" />
          </span>

          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            Сессия
          </span>
        </div>

        <h1 className="font-hand text-4xl leading-none text-ink">
          Настройка собеседования
        </h1>

        <p className="text-sm text-muted">
          Выберите источник вопросов и параметры сессии
        </p>
      </div>

      {/* Переключатель источника собеседования */}
      <div className="inline-flex p-1 bg-white/60 border border-line rounded-full text-sm">
        <button
          type="button"
          onClick={() => p.setSourceType('PROFESSION')}
          className={`px-4 py-1.5 rounded-full transition cursor-pointer ${
            p.sourceType === 'PROFESSION'
              ? 'bg-accent-soft text-accent font-medium shadow-card'
              : 'text-muted hover:text-ink'
          }`}
        >
          По профессии
        </button>

        <button
          type="button"
          onClick={() => p.setSourceType('VACANCY')}
          className={`px-4 py-1.5 rounded-full transition cursor-pointer ${
            p.sourceType === 'VACANCY'
              ? 'bg-accent-soft text-accent font-medium shadow-card'
              : 'text-muted hover:text-ink'
          }`}
        >
          По моей вакансии
        </button>
      </div>

      <div className="relative rounded-card bg-panel border border-line shadow-card p-6">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />

        <div className="relative space-y-4">
          {p.sourceType === 'PROFESSION' ? (
            <>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Целевая профессия
                </label>

                <select
                  value={p.professionId}
                  onChange={(e) => p.setProfessionId(Number(e.target.value))}
                  className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
                >
                  {MOCK_PROFESSIONS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Источник вопросов
                </label>

                <select
                  value={p.questionSource}
                  onChange={(e) =>
                    p.setQuestionSource(
                      e.target.value as 'DATABASE' | 'AI'
                    )
                  }
                  className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
                >
                  <option value="DATABASE">
                    Из базы данных
                  </option>

                  <option value="AI">
                    Генерация искусственным интеллектом
                  </option>
                </select>

                <p className="text-xs text-muted mt-2">
                  {p.questionSource === 'DATABASE'
                    ? 'Вопросы будут выбраны из существующей базы.'
                    : 'Искусственный интеллект создаст новые вопросы под выбранные параметры.'}
                </p>
              </div>
            </>
          ) : (
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                Сохранённая вакансия
              </label>

              <select
                value={p.vacancyId}
                onChange={(e) => p.setVacancyId(Number(e.target.value))}
                className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
              >
                {INITIAL_VACANCIES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({v.company_name})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                Сложность
              </label>

              <select
                value={p.difficulty}
                onChange={(e) =>
                  p.setDifficulty(e.target.value as Difficulty)
                }
                className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
              >
                <option value="EASY">EASY (Лёгкая)</option>
                <option value="MEDIUM">MEDIUM (Средняя)</option>
                <option value="HARD">HARD (Сложная)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                Уровень
              </label>

              <select
                value={p.experienceLevel}
                onChange={(e) =>
                  p.setExperienceLevel(
                    e.target.value as ExperienceLevel
                  )
                }
                className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
              >
                <option value="JUNIOR">JUNIOR</option>
                <option value="MIDDLE">MIDDLE</option>
                <option value="SENIOR">SENIOR</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                Формат вопросов
              </label>

              <select
                value={p.mode}
                onChange={(e) =>
                  p.setMode(e.target.value as InterviewMode)
                }
                className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
              >
                <option value="HARD">HARD (Технические)</option>
                <option value="SOFT">SOFT (Поведенческие)</option>
                <option value="MIXED">MIXED (Смешанные)</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-2">
              Количество вопросов:{' '}
              <span className="text-ink font-bold">
                {p.questionCount}
              </span>
            </label>

            <input
              type="range"
              min={1}
              max={20}
              value={p.questionCount}
              onChange={(e) =>
                p.setQuestionCount(Number(e.target.value))
              }
              className="w-full accent-accent"
            />

            <div className="flex justify-between text-xs text-muted mt-1.5 select-none">
              <span>1</span>
              <span>10</span>
              <span>20</span>
            </div>

            <p className="text-xs text-muted mt-2">
              Для быстрой тренировки обычно достаточно 3–5 вопросов.
            </p>
          </div>
        </div>
      </div>

      <button
        onClick={p.onStart}
        disabled={p.loading}
        className="bg-accent hover:opacity-90 disabled:opacity-50 text-white font-medium px-6 py-2.5 rounded-md text-sm transition cursor-pointer"
      >
        {p.loading ? 'Подбираем вопросы...' : 'Начать собеседование →'}
      </button>
    </div>
  );
}
