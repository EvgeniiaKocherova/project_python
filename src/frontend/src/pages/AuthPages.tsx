import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, UserPlus } from 'lucide-react';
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
    <div className="max-w-md mx-auto px-6 py-16 space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <KeyRound className="w-5 h-5" />
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            Вход
          </span>
        </div>
        <h1 className="font-hand text-4xl leading-none text-ink">Вход в пространство</h1>
        <p className="text-sm text-muted">За первый вход за день начисляется +10 баллов</p>
      </div>

      <form onSubmit={handleSubmit} className="relative rounded-card bg-panel border border-line shadow-card p-6 space-y-4">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
        <div className="relative space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Пароль</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-accent hover:opacity-90 text-white py-2 rounded-md text-sm font-medium cursor-pointer transition"
          >
            Продолжить
          </button>
        </div>
      </form>

      <p className="text-sm text-muted">
        Ещё нет профиля?{' '}
        <Link to="/register" className="text-accent hover:underline">
          Создать аккаунт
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
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onRegister({
      email,
      full_name: fullName,
      // Значения по умолчанию: уровень и профессию можно изменить позже
      // в профиле или перед началом собеседования.
      experience_level: 'JUNIOR',
      target_profession_id: MOCK_PROFESSIONS[0]?.id ?? 1,
    });
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto px-6 py-12 space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <UserPlus className="w-5 h-5" />
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">
            Регистрация
          </span>
        </div>
        <h1 className="font-hand text-4xl leading-none text-ink">Регистрация</h1>
        <p className="text-sm text-muted">Создайте аккаунт — уровень и профессию можно будет указать позже</p>
      </div>

      <form onSubmit={handleSubmit} className="relative rounded-card bg-panel border border-line shadow-card p-6 space-y-4">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
        <div className="relative space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Имя и фамилия</label>
            <input
              type="text"
              required
              placeholder="Иван Иванов"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Email</label>
            <input
              type="email"
              required
              placeholder="ivan@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Пароль</label>
            <input
              type="password"
              required
              placeholder="Минимум 6 символов"
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-accent hover:opacity-90 text-white py-2 rounded-md text-sm font-medium cursor-pointer transition"
          >
            Создать аккаунт
          </button>
        </div>
      </form>

      <p className="text-sm text-muted">
        Уже зарегистрированы?{' '}
        <Link to="/login" className="text-accent hover:underline">
          Войти
        </Link>
      </p>
    </div>
  );
}
