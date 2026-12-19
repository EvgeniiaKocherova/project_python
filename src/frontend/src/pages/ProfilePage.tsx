import { User } from 'lucide-react';
import { ALL_SKILLS, MOCK_PROFESSIONS } from '../api/mockApi';
import type { ExperienceLevel, UserProfile } from '../types/database';

interface Props {
  user: UserProfile;
  onUpdateUser: (patch: Partial<UserProfile>) => void;
}

export function ProfilePage({ user, onUpdateUser }: Props) {
  const toggleSkill = (skill: string) => {
    const exists = user.skills.includes(skill);
    const updated = exists
      ? user.skills.filter((s) => s !== skill)
      : [...user.skills, skill];
    onUpdateUser({ skills: updated });
  };

  return (
    <div className="max-w-3xl mx-auto px-8 py-12 space-y-8">
      {/* Заголовок */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <User className="w-5 h-5" />
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            Профиль
          </span>
        </div>
        <h1 className="text-3xl font-bold text-ink">Профиль и навыки</h1>
        <p className="text-sm text-muted">{user.email}</p>
      </div>

      {/* Поля */}
      <div className="relative rounded-card bg-panel border border-line shadow-card p-6">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">Имя</label>
            <input
              type="text"
              value={user.full_name}
              onChange={(e) => onUpdateUser({ full_name: e.target.value })}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">Уровень</label>
            <select
              value={user.experience_level}
              onChange={(e) => onUpdateUser({ experience_level: e.target.value as ExperienceLevel })}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
            >
              <option value="JUNIOR">JUNIOR</option>
              <option value="MIDDLE">MIDDLE</option>
              <option value="SENIOR">SENIOR</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">Профессия</label>
            <select
              value={user.target_profession_id || 1}
              onChange={(e) => onUpdateUser({ target_profession_id: Number(e.target.value) })}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
            >
              {MOCK_PROFESSIONS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Навыки */}
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <p className="text-sm font-semibold text-ink">Теги навыков</p>
          <span className="flex-1 h-px bg-line" />
          <span className="text-xs text-muted">нажмите, чтобы выбрать</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_SKILLS.map((skill) => {
            const active = user.skills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-3 py-1 rounded-full text-sm transition cursor-pointer border ${
                  active
                    ? 'bg-accent-soft border-accent/40 text-accent font-medium'
                    : 'bg-white/60 border-line text-muted hover:text-ink hover:border-accent/40'
                }`}
              >
                {active ? `✓ ${skill}` : skill}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
