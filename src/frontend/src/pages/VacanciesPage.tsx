import { useState } from 'react';
import { Briefcase, Plus } from 'lucide-react';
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
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Plus className="w-5 h-5 text-indigo-600" />
          Добавить вакансию для подготовки
        </h1>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input
              type="text"
              required
              placeholder="Должность (напр. Python Developer)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="border border-slate-300 rounded-xl p-3"
            />
            <input
              type="text"
              placeholder="Компания (необязательно)"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="border border-slate-300 rounded-xl p-3"
            />
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as 'MANUAL' | 'HH')}
              className="border border-slate-300 rounded-xl p-3 bg-white"
            >
              <option value="MANUAL">Вручную (MANUAL)</option>
              <option value="HH">HeadHunter (HH)</option>
            </select>
          </div>
          <textarea
            rows={3}
            required
            placeholder="Вставьте описание вакансии и требуемые навыки (Python, FastAPI, SQL...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          />
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium cursor-pointer"
          >
            Сохранить вакансию
          </button>
        </form>
      </div>

      <div className="space-y-3">
        <h2 className="font-bold text-lg">Сохранённые вакансии ({vacancies.length})</h2>
        {vacancies.map((v) => (
          <div key={v.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-indigo-600" />
                <h3 className="font-bold text-lg">{v.title}</h3>
                {v.company_name && <span className="text-sm text-slate-500">в {v.company_name}</span>}
              </div>
              <span className="text-xs px-2.5 py-1 rounded-md bg-slate-100 font-medium">{v.source_type}</span>
            </div>
            <p className="text-sm text-slate-600">{v.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
