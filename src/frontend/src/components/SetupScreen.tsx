import { Play } from 'lucide-react';
import { MOCK_PROFESSIONS, INITIAL_VACANCIES } from '../api/mockApi';
import type { Difficulty, ExperienceLevel, InterviewMode } from '../types/database';

interface Props {
  sourceType: 'PROFESSION' | 'VACANCY';
  setSourceType: (v: 'PROFESSION' | 'VACANCY') => void;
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
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Новое собеседование</h1>
        <p className="text-slate-500 text-sm mt-1">
          Выберите профессию или вакансию для генерации вопросов
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 p-1 bg-slate-100 rounded-xl">
        <button
          type="button"
          onClick={() => p.setSourceType('PROFESSION')}
          className={`py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
            p.sourceType === 'PROFESSION' ? 'bg-white shadow text-indigo-600' : 'text-slate-600'
          }`}
        >
          По профессии
        </button>
        <button
          type="button"
          onClick={() => p.setSourceType('VACANCY')}
          className={`py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
            p.sourceType === 'VACANCY' ? 'bg-white shadow text-indigo-600' : 'text-slate-600'
          }`}
        >
          По моей вакансии
        </button>
      </div>

      {p.sourceType === 'PROFESSION' ? (
        <div>
          <label className="block text-sm font-medium mb-2">Целевая профессия</label>
          <select
            value={p.professionId}
            onChange={(e) => p.setProfessionId(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl p-3 bg-white"
          >
            {MOCK_PROFESSIONS.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
        </div>
      ) : (
        <div>
          <label className="block text-sm font-medium mb-2">Сохранённая вакансия</label>
          <select
            value={p.vacancyId}
            onChange={(e) => p.setVacancyId(Number(e.target.value))}
            className="w-full border border-slate-300 rounded-xl p-3 bg-white"
          >
            {INITIAL_VACANCIES.map((v) => (
              <option key={v.id} value={v.id}>{v.title} ({v.company_name})</option>
            ))}
          </select>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1.5">Сложность</label>
          <select
            value={p.difficulty}
            onChange={(e) => p.setDifficulty(e.target.value as Difficulty)}
            className="w-full border border-slate-300 rounded-xl p-2.5 bg-white"
          >
            <option value="EASY">EASY (Лёгкая)</option>
            <option value="MEDIUM">MEDIUM (Средняя)</option>
            <option value="HARD">HARD (Сложная)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Уровень</label>
          <select
            value={p.experienceLevel}
            onChange={(e) => p.setExperienceLevel(e.target.value as ExperienceLevel)}
            className="w-full border border-slate-300 rounded-xl p-2.5 bg-white"
          >
            <option value="JUNIOR">JUNIOR</option>
            <option value="MIDDLE">MIDDLE</option>
            <option value="SENIOR">SENIOR</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1.5">Тип вопросов</label>
          <select
            value={p.mode}
            onChange={(e) => p.setMode(e.target.value as InterviewMode)}
            className="w-full border border-slate-300 rounded-xl p-2.5 bg-white"
          >
            <option value="HARD">HARD (Технические)</option>
            <option value="SOFT">SOFT (Поведенческие)</option>
            <option value="MIXED">MIXED (Смешанные)</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1.5">
          Количество вопросов: {p.questionCount}
        </label>
        <input
          type="range"
          min={1}
          max={3}
          value={p.questionCount}
          onChange={(e) => p.setQuestionCount(Number(e.target.value))}
          className="w-full accent-indigo-600"
        />
      </div>

      <button
        onClick={p.onStart}
        disabled={p.loading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <Play className="w-5 h-5" />
        {p.loading ? 'Подбираем вопросы...' : 'Начать собеседование'}
      </button>
    </div>
  );
}
