import { useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Award, Briefcase, Home, LayoutDashboard, LogOut, PlayCircle, Target, User } from 'lucide-react';
import {
  INITIAL_TRANSACTIONS,
  INITIAL_USER,
  INITIAL_VACANCIES,
} from './api/mockApi';
import type { PointTransaction, UserProfile, Vacancy } from './types/database';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { InterviewPage } from './pages/InterviewPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { VacanciesPage } from './pages/VacanciesPage';

function Sidebar({
  isAuth,
  user,
  onLogout,
}: {
  isAuth: boolean;
  user: UserProfile;
  onLogout: () => void;
}) {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Главная', icon: Home, public: true },
    { path: '/dashboard', label: 'Кабинет', icon: LayoutDashboard, public: false },
    { path: '/interview', label: 'Собеседование', icon: PlayCircle, public: false },
    { path: '/vacancies', label: 'Мои вакансии', icon: Briefcase, public: false },
    { path: '/profile', label: 'Профиль и навыки', icon: User, public: false },
  ];

  return (
    <aside className="w-64 shrink-0 bg-panel border-r border-line min-h-screen flex flex-col justify-between p-3 select-none">
      <div className="space-y-4">
        <div className="px-2 py-1.5 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-semibold text-sm text-ink">
            <Target className="w-4 h-4 text-accent" />
            <span className="truncate">Interview Space</span>
          </Link>
          {isAuth && (
            <span className="inline-flex items-center gap-1 text-xs font-medium bg-white/70 text-ink px-2 py-0.5 rounded border border-line">
              <Award className="w-3.5 h-3.5 text-rose" />
              {user.total_points}
            </span>
          )}
        </div>

        <nav className="space-y-0.5">
          {navItems
            .filter((item) => item.public || isAuth)
            .map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-sm transition ${
                    isActive(item.path)
                      ? 'bg-accent-soft font-medium text-ink'
                      : 'text-muted hover:bg-white/60 hover:text-ink'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
        </nav>
      </div>

      <div className="pt-4 border-t border-line">
        {isAuth ? (
          <div className="flex items-center justify-between px-2 py-1.5 text-sm">
            <div className="truncate">
              <p className="font-medium text-ink truncate">{user.full_name}</p>
              <p className="text-xs text-muted">{user.experience_level}</p>
            </div>
            <button
              onClick={onLogout}
              title="Выйти"
              className="p-1.5 text-muted hover:text-ink hover:bg-white/60 rounded cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-1.5 px-1">
            <Link
              to="/login"
              className="block w-full text-center py-1.5 text-sm font-medium text-ink bg-white/70 hover:bg-white rounded-md border border-line transition"
            >
              Войти
            </Link>
            <Link
              to="/register"
              className="block w-full text-center py-1.5 text-sm font-medium text-white bg-accent hover:opacity-90 rounded-md transition"
            >
              Регистрация
            </Link>
          </div>
        )}
      </div>
    </aside>
  );
}

export default function App() {
  const [isAuth, setIsAuth] = useState<boolean>(false);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [vacancies, setVacancies] = useState<Vacancy[]>(INITIAL_VACANCIES);
  const [transactions, setTransactions] = useState<PointTransaction[]>(INITIAL_TRANSACTIONS);

  const handleLogin = (email: string) => {
    setUser((prev) => ({
      ...prev,
      email,
      total_points: prev.total_points + 10,
    }));
    setTransactions((prev) => [
      { id: Date.now(), points: 10, reason: 'DAILY_LOGIN', created_at: 'Только что' },
      ...prev,
    ]);
    setIsAuth(true);
  };

  const handleRegister = (data: {
    email: string;
    full_name: string;
    experience_level: UserProfile['experience_level'];
    target_profession_id: number;
  }) => {
    setUser({
      user_id: 2,
      email: data.email,
      full_name: data.full_name,
      experience_level: data.experience_level,
      target_profession_id: data.target_profession_id,
      total_points: 10,
      skills: [],
      completed_interviews: 0,
      avg_score: 0,
    });
    setTransactions([
      { id: Date.now(), points: 10, reason: 'DAILY_LOGIN', created_at: 'Только что' },
    ]);
    setIsAuth(true);
  };

  const handleAddVacancy = (v: Omit<Vacancy, 'id'>) => {
    setVacancies((prev) => [{ ...v, id: Date.now() }, ...prev]);
  };

  const handleInterviewComplete = (pointsAwarded: number, score: number) => {
    setUser((prev) => {
      const totalCount = prev.completed_interviews + 1;
      const newAvg = Number(
        ((prev.avg_score * prev.completed_interviews + score) / totalCount).toFixed(2)
      );
      return {
        ...prev,
        total_points: prev.total_points + pointsAwarded,
        completed_interviews: totalCount,
        avg_score: newAvg,
      };
    });
    setTransactions((prev) => [
      { id: Date.now(), points: pointsAwarded, reason: 'INTERVIEW_COMPLETED', created_at: 'Только что' },
      ...prev,
    ]);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-canvas text-ink flex">
        <Sidebar isAuth={isAuth} user={user} onLogout={() => setIsAuth(false)} />

        <main className="flex-1 min-w-0 overflow-y-auto">
          <Routes>
            <Route path="/" element={<LandingPage isAuth={isAuth} />} />
            <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
            <Route path="/register" element={<RegisterPage onRegister={handleRegister} />} />
            <Route
              path="/dashboard"
              element={
                isAuth ? (
                  <DashboardPage user={user} vacancies={vacancies} transactions={transactions} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/interview"
              element={
                isAuth ? (
                  <InterviewPage user={user} onComplete={handleInterviewComplete} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/vacancies"
              element={
                isAuth ? (
                  <VacanciesPage vacancies={vacancies} onAddVacancy={handleAddVacancy} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            <Route
              path="/profile"
              element={
                isAuth ? (
                  <ProfilePage user={user} onUpdateUser={(patch) => setUser({ ...user, ...patch })} />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
