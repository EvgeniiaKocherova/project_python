import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MOCK_PROFESSIONS } from '../api/mockApi';
import type { ExperienceLevel } from '../types/database';

interface LoginProps {
  onLogin: (email: string) => void;
}

export function LoginPage({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('alice@example.com');
  const [password, setPassword] = useState('123456');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email);
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 mt-8">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Вход в аккаунт</h1>
        <p className="text-sm text-slate-500 mt-1">За первый вход за день начисляется +10 баллов</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Пароль</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium cursor-pointer"
        >
          Войти
        </button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Нет аккаунта?{' '}
        <Link to="/register" className="text-indigo-600 font-medium hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </div>
  );
}

interface RegisterProps {
  onRegister: (data: {
    email: string;
    full_name: string;
    experience_level: ExperienceLevel;
    target_profession_id: number;
  }) => void;
}

export function RegisterPage({ onRegister }: RegisterProps) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [level, setLevel] = useState<ExperienceLevel>('JUNIOR');
  const [professionId, setProfessionId] = useState<number>(1);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister({
      email,
      full_name: fullName,
      experience_level: level,
      target_profession_id: professionId,
    });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6 mt-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Регистрация</h1>
        <p className="text-sm text-slate-500 mt-1">Создайте профиль кандидата</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Имя и фамилия</label>
          <input
            type="text"
            required
            placeholder="Иван Иванов"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            required
            placeholder="ivan@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Ваш уровень</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as ExperienceLevel)}
              className="w-full border border-slate-300 rounded-xl p-3 bg-white"
            >
              <option value="JUNIOR">JUNIOR</option>
              <option value="MIDDLE">MIDDLE</option>
              <option value="SENIOR">SENIOR</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Профессия</label>
            <select
              value={professionId}
              onChange={(e) => setProfessionId(Number(e.target.value))}
              className="w-full border border-slate-300 rounded-xl p-3 bg-white"
            >
              {MOCK_PROFESSIONS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Пароль</label>
          <input
            type="password"
            required
            placeholder="Минимум 6 символов"
            className="w-full border border-slate-300 rounded-xl p-3"
          />
        </div>
        <button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium cursor-pointer"
        >
          Создать аккаунт
        </button>
      </form>

      <p className="text-center text-sm text-slate-600">
        Уже есть аккаунт?{' '}
        <Link to="/login" className="text-indigo-600 font-medium hover:underline">
          Войти
        </Link>
      </p>
    </div>
  );
}
