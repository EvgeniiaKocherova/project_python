import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, UserPlus } from 'lucide-react';
import type { ExperienceLevel } from '../api/mockApi';

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
}

export function LoginPage({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onLogin(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось войти');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16 space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <KeyRound className="w-5 h-5" />
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">Вход</span>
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

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:opacity-90 disabled:opacity-50 text-white py-2 rounded-md text-sm font-medium cursor-pointer transition"
          >
            {loading ? 'Входим...' : 'Продолжить'}
          </button>
        </div>
      </form>

      <p className="text-sm text-muted">
        Ещё нет профиля?{' '}
        <Link to="/register" className="text-accent hover:underline">Создать аккаунт</Link>
      </p>
    </div>
  );
}

interface RegisterProps {
  onRegister: (data: {
    email: string;
    password: string;
    full_name: string;
    experience_level: ExperienceLevel;
  }) => Promise<void>;
}

export function RegisterPage({ onRegister }: RegisterProps) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onRegister({
        email,
        password,
        full_name: fullName,
        experience_level: 'JUNIOR',
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Не удалось зарегистрироваться');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-12 space-y-6">
      <div className="space-y-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
            <UserPlus className="w-5 h-5" />
          </span>
          <span className="text-xs uppercase tracking-[0.2em] text-muted">Регистрация</span>
        </div>
        <h1 className="font-hand text-4xl leading-none text-ink">Регистрация</h1>
        <p className="text-sm text-muted">Создайте аккаунт — профессию можно будет указать позже</p>
      </div>

      <form onSubmit={handleSubmit} className="relative rounded-card bg-panel border border-line shadow-card p-6 space-y-4">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
        <div className="relative space-y-4">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">Имя и фамилия</label>
            <input
              type="text"
              required
              minLength={1}
              maxLength={200}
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
              maxLength={255}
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
              minLength={8}
              maxLength={128}
              placeholder="Минимум 8 символов"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-md px-3 py-2 text-sm text-ink placeholder:text-muted/70"
            />
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-accent hover:opacity-90 disabled:opacity-50 text-white py-2 rounded-md text-sm font-medium cursor-pointer transition"
          >
            {loading ? 'Создаём аккаунт...' : 'Создать аккаунт'}
          </button>
        </div>
      </form>

      <p className="text-sm text-muted">
        Уже зарегистрированы?{' '}
        <Link to="/login" className="text-accent hover:underline">Войти</Link>
      </p>
    </div>
  );
}