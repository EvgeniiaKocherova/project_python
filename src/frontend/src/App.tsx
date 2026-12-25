import { useEffect, useState } from 'react';
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import {
  Award,
  Briefcase,
  Home,
  LayoutDashboard,
  LogOut,
  PlayCircle,
  Target,
  User,
} from 'lucide-react';

import {
  INITIAL_USER,
  INITIAL_VACANCIES,
} from './api/mockApi';

import { getPointsHistory } from './api/points';

import type {
  PointTransaction,
  UserProfile,
  Vacancy,
} from './types/database';

import { LoginPage, RegisterPage } from './pages/AuthPages';
import { DashboardPage } from './pages/DashboardPage';
import { InterviewPage } from './pages/InterviewPage';
import { LandingPage } from './pages/LandingPage';
import { ProfilePage } from './pages/ProfilePage';
import { VacanciesPage } from './pages/VacanciesPage';

import {
  getCurrentProfile,
  getCurrentUser,
  loginUser,
  registerUser,
} from './api/auth';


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

  const isActive = (path: string) =>
    location.pathname === path;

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
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold text-sm text-ink"
          >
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
              <p className="font-medium text-ink truncate">
                {user.full_name}
              </p>
              <p className="text-xs text-muted">
                {user.experience_level}
              </p>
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
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  const [user, setUser] = useState<UserProfile>(INITIAL_USER);

  const [vacancies, setVacancies] =
    useState<Vacancy[]>(INITIAL_VACANCIES);

  // История начислений загружается из PostgreSQL через API.
  const [transactions, setTransactions] =
    useState<PointTransaction[]>([]);


  // Загружаем историю начислений текущего пользователя.
  const loadPointsHistory = async (token: string) => {
    try {
      const history = await getPointsHistory(token);
      setTransactions(history);
    } catch (error) {
      console.error('Ошибка загрузки истории баллов:', error);
      setTransactions([]);
    }
  };


  // Проверяем сохранённый токен при запуске приложения.
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');

      if (!token) {
        setIsAuthLoading(false);
        return;
      }

      try {
        const currentUser = await getCurrentUser(token);

        if (!currentUser.is_active) {
          localStorage.removeItem('access_token');
          return;
        }

        const profile = await getCurrentProfile(token);

        setUser({
          ...profile,
          email: currentUser.email,
        });

        await loadPointsHistory(token);

        setIsAuth(true);
      } catch (error) {
        console.error('Ошибка загрузки пользователя:', error);

        if (
          error instanceof Error &&
          (
            error.message.includes(': 401') ||
            error.message.includes(': 403')
          )
        ) {
          localStorage.removeItem('access_token');
        }

        setIsAuth(false);
        setTransactions([]);
      } finally {
        setIsAuthLoading(false);
      }
    };

    checkAuth();
  }, []);


  // Вход пользователя.
  const handleLogin = async (
    email: string,
    password: string
  ) => {
    const result = await loginUser(email, password);

    const currentUser = await getCurrentUser(result.access_token);
    const profile = await getCurrentProfile(result.access_token);

    setUser({
      ...profile,
      email: currentUser.email,
    });

    localStorage.setItem('access_token', result.access_token);

    await loadPointsHistory(result.access_token);

    setIsAuth(true);
  };


  // Регистрация пользователя.
  const handleRegister = async (data: {
    email: string;
    password: string;
    full_name: string;
    experience_level: UserProfile['experience_level'];
  }) => {
    await registerUser(data);

    const auth = await loginUser(data.email, data.password);

    const currentUser = await getCurrentUser(auth.access_token);
    const profile = await getCurrentProfile(auth.access_token);

    setUser({
      ...profile,
      email: currentUser.email,
    });

    localStorage.setItem('access_token', auth.access_token);

    await loadPointsHistory(auth.access_token);

    setIsAuth(true);
  };


  // Добавление вакансии.
  const handleAddVacancy = (v: Omit<Vacancy, 'id'>) => {
    setVacancies((prev) => [
      { ...v, id: Date.now() },
      ...prev,
    ]);
  };


  // Обработка завершённого собеседования.
  const handleInterviewComplete = async (
    pointsAwarded: number,
    score: number
  ) => {
    setUser((prev) => {
      const totalCount = prev.completed_interviews + 1;

      const newAvg = Number(
        (
          (prev.avg_score * prev.completed_interviews + score) /
          totalCount
        ).toFixed(2)
      );

      return {
        ...prev,
        total_points: prev.total_points + pointsAwarded,
        completed_interviews: totalCount,
        avg_score: newAvg,
      };
    });

    // Обновляем историю начислений после завершения интервью.
    const token = localStorage.getItem('access_token');

    if (token) {
      await loadPointsHistory(token);
    }
  };


  // Выход из аккаунта.
  const handleLogout = () => {
    localStorage.removeItem('access_token');

    setIsAuth(false);
    setUser(INITIAL_USER);
    setTransactions([]);
  };


  // Пока проверяем токен, не показываем страницы авторизации.
  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center">
        <p className="text-muted">
          Проверяем авторизацию...
        </p>
      </div>
    );
  }


  return (
    <BrowserRouter>
      <div className="min-h-screen bg-canvas text-ink flex">
        <Sidebar
          isAuth={isAuth}
          user={user}
          onLogout={handleLogout}
        />

        <main className="flex-1 min-w-0 overflow-y-auto">
          <Routes>
            <Route
              path="/"
              element={<LandingPage isAuth={isAuth} />}
            />

            <Route
              path="/login"
              element={<LoginPage onLogin={handleLogin} />}
            />

            <Route
              path="/register"
              element={<RegisterPage onRegister={handleRegister} />}
            />

            <Route
              path="/dashboard"
              element={
                isAuth ? (
                  <DashboardPage
                    user={user}
                    vacancies={vacancies}
                    transactions={transactions}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            <Route
              path="/interview"
              element={
                isAuth ? (
                  <InterviewPage
                    user={user}
                    onComplete={handleInterviewComplete}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            <Route
              path="/vacancies"
              element={
                isAuth ? (
                  <VacanciesPage
                    vacancies={vacancies}
                    onAddVacancy={handleAddVacancy}
                  />
                ) : (
                  <Navigate to="/login" />
                )
              }
            />

            <Route
              path="/profile"
              element={
                isAuth ? (
                  <ProfilePage
                    user={user}
                    onUpdateUser={(patch) =>
                      setUser((prev) => ({ ...prev, ...patch }))
                    }
                  />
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
