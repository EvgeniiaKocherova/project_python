import { Link } from 'react-router-dom';
import { Award, CheckCircle, Cpu, Sparkles, Target } from 'lucide-react';

export function LandingPage({ isAuth }: { isAuth: boolean }) {
  return (
    <div className="space-y-16 py-8">
      <section className="text-center max-w-2xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-sm font-medium">
          <Sparkles className="w-4 h-4" />
          <span>Тренажёр технических и HR-собеседований</span>
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">
          Подготовьтесь к реальному офферу с помощью ИИ
        </h1>
        <p className="text-lg text-slate-600">
          Выбирайте целевую профессию или загружайте реальную вакансию. Отвечайте на вопросы, получайте разбор от ИИ и отслеживайте свой прогресс.
        </p>
        <div className="flex justify-center gap-4 pt-2">
          {isAuth ? (
            <Link
              to="/dashboard"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition"
            >
              Перейти в личный кабинет
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-medium transition"
              >
                Начать бесплатно
              </Link>
              <Link
                to="/login"
                className="bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 px-6 py-3 rounded-xl font-medium transition"
              >
                Войти в аккаунт
              </Link>
            </>
          )}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg">По профессии или вакансии</h3>
          <p className="text-sm text-slate-600">
            Проходите базовые интервью по специальности или добавьте описание конкретной вакансии с HH.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg">Детальная оценка ИИ</h3>
          <p className="text-sm text-slate-600">
            Система оценивает точность, полноту и ясность каждого ответа, выделяя сильные и слабые стороны.
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg">Система баллов и прогресса</h3>
          <p className="text-sm text-slate-600">
            Получайте бонусные баллы за ежедневный вход и высокие результаты на собеседованиях.
          </p>
        </div>
      </section>

      <section className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold">Доступные направления</h2>
        <div className="flex flex-wrap justify-center gap-3 text-sm">
          {['Backend Developer', 'Frontend Developer', 'Data Analyst', 'DevOps Engineer', 'Fullstack Developer'].map((role) => (
            <span key={role} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-slate-100 text-slate-700 font-medium">
              <CheckCircle className="w-4 h-4 text-indigo-600" />
              {role}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
