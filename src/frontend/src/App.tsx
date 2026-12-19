import { useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { Award, LogOut, Sparkles, User } from 'lucide-react';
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
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
        <header className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-10">
          <div className="max-w-5xl mx-auto flex flex-wrap justify-between items-center gap-4">
            <Link to="/" className="flex items-center gap-2 font-bold text-lg text-indigo-600">
              <Sparkles className="w-6 h-6" />
              <span>Job Interview Platform</span>
            </Link>

            {isAuth ? (
              <div className="flex items-center gap-6 text-sm">
                <nav className="flex items-center gap-5 font-medium text-slate-600">
                  <Link to="/dashboard" className="hover:text-indigo-600">Кабинет</Link>
                  <Link to="/interview" className="hover:text-indigo-600">Собеседование</Link>
                  <Link to="/vacancies" className="hover:text-indigo-600">Вакансии</Link>
                  <Link to="/profile" className="hover:text-indigo-600">Профиль</Link>
                </nav>

                <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                  <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-700 px-3 py-1 rounded-full font-semibold border border-amber-200">
                    <Award className="w-4 h-4" />
                    {user.total_points}
                  </span>
                  <Link to="/profile" className="hidden sm:flex items-center gap-1.5 text-slate-700 font-medium">
                    <User className="w-4 h-4" />
                    {user.full_name}
                  </Link>
                  <button
                    onClick={() => setIsAuth(false)}
                    title="Выйти"
                    className="text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-3 text-sm font-medium">
                <Link to="/login" className="text-slate-600 hover:text-slate-900 px-3 py-2">
                  Войти
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl transition"
                >
                  Регистрация
                </Link>
              </div>
            )}
          </div>
        </header>

        <main className="max-w-5xl w-full mx-auto p-6 flex-1">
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
