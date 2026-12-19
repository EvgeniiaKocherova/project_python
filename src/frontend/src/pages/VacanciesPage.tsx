import { useState } from 'react';
import { Briefcase } from 'lucide-react';
import type { Vacancy } from '../types/database';

interface Props {
  vacancies: Vacancy[];
  onAddVacancy: (v: Omit<Vacancy, 'id'>) => void;
}

export function VacanciesPage({ vacancies, onAddVacancy }: Props) {
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [sourceType, setSourceType] = useState<'MANUAL' | 'HH'>('MANUAL');
  const [description, setDescription] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    onAddVacancy({
      title,
      company_name: company || null,
      source_type: sourceType,
      description,
    });
    setTitle('');
    setCompany('');
    setDescription('');
  };

  return (
    <div className="max-w-3xl mx-auto px-8 py-12 space-y-10">
      {/* Заголовок */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Briefcase className="w-5 h-5" />
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            Вакансии
          </span>
        </div>
        <h1 className="text-3xl font-bold text-ink">Мои вакансии</h1>
        <p className="text-sm text-muted">
          Добавляйте описания реальных вакансий, чтобы генерировать вопросы строго под их требования.
        </p>
      </div>

      {/* Форма */}
      <form onSubmit={handleCreate} className="relative rounded-card bg-panel border border-line shadow-card p-6 space-y-4">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
        <div className="relative space-y-4">
          <p className="text-sm font-semibold text-ink">Новая запись</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Должность (Python Dev)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
            <input
              type="text"
              placeholder="Компания"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as 'MANUAL' | 'HH')}
              className="border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
            >
              <option value="MANUAL">MANUAL (Вручную)</option>
              <option value="HH">HH (HeadHunter)</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            placeholder="Вставьте текст требований (Python, FastAPI, PostgreSQL, Docker...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
          />
          <button
            type="submit"
            className="bg-accent hover:opacity-90 text-white px-4 py-1.5 rounded-md text-sm font-medium cursor-pointer transition"
          >
            Добавить в список
          </button>
        </div>
      </form>

      {/* Список */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 border-b border-line pb-2">
          <h2 className="font-semibold text-base text-ink">Сохранённые ({vacancies.length})</h2>
          <span className="flex-1 h-px bg-line" />
        </div>
        <div className="divide-y divide-line">
          {vacancies.map((v) => (
            <div key={v.id} className="py-4 space-y-1.5">
              <div className="flex items-center justify-between gap-4">
                <div className="font-semibold text-base text-ink">
                  {v.title} {v.company_name && <span className="font-normal text-muted">— {v.company_name}</span>}
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-white/70 border border-line text-muted">
                  {v.source_type}
                </span>
              </div>
              <p className="text-sm text-muted leading-relaxed">{v.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
