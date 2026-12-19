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
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Профиль кандидата</h1>
        <p className="text-sm text-slate-500">{user.email}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Имя</label>
          <input
            type="text"
            value={user.full_name}
            onChange={(e) => onUpdateUser({ full_name: e.target.value })}
            className="w-full border border-slate-300 rounded-xl p-2.5"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Уровень</label>
          <select
            value={user.experience_level}
            onChange={(e) => onUpdateUser({ experience_level: e.target.value as ExperienceLevel })}
            className="w-full border border-slate-300 rounded-xl p-2.5 bg-white"
          >
            <option value="JUNIOR">JUNIOR</option>
            <option value="MIDDLE">MIDDLE</option>
            <option value="SENIOR">SENIOR</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Целевая профессия</label>
          <select
            value={user.target_profession_id || 1}
            onChange={(e) => onUpdateUser({ target_profession_id: Number(e.target.value) })}
            className="w-full border border-slate-300 rounded-xl p-2.5 bg-white"
          >
            {MOCK_PROFESSIONS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Мои навыки (нажмите, чтобы добавить или убрать)</label>
        <div className="flex flex-wrap gap-2">
          {ALL_SKILLS.map((skill) => {
            const active = user.skills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium border transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300'
                }`}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
