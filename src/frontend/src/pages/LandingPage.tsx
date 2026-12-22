import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Lightbulb, Target } from 'lucide-react';

function SwirlBackground() {
  return (
    <svg
      viewBox="0 0 800 208"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="swirl-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#f7dce9" />
          <stop offset="50%" stop-color="#f1c9df" />
          <stop offset="100%" stop-color="#e7d4ef" />
        </linearGradient>
        <radialGradient id="swirl-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </radialGradient>
      </defs>

      <rect width="800" height="208" fill="url(#swirl-bg)" />

      <g transform="translate(610 104)" fill="none" strokeLinecap="round">
        <path
          d="M0 0
             a10 10 0 1 1 -10 10
             a22 22 0 1 1 22 -22
             a34 34 0 1 1 -34 34
             a46 46 0 1 1 46 -46
             a58 58 0 1 1 -58 58
             a70 70 0 1 1 70 -70
             a82 82 0 1 1 -82 82
             a94 94 0 1 1 94 -94
             a106 106 0 1 1 -106 106
             a118 118 0 1 1 118 -118"
          stroke="#e58bb8"
          strokeWidth="16"
          opacity="0.75"
        />
        <path
          d="M0 0
             a6 6 0 1 0 6 -6
             a18 18 0 1 0 -18 18
             a30 30 0 1 0 30 -30
             a42 42 0 1 0 -42 42
             a54 54 0 1 0 54 -54
             a66 66 0 1 0 -66 66
             a78 78 0 1 0 78 -78
             a90 90 0 1 0 -90 90
             a102 102 0 1 0 102 -102"
          stroke="#b9a4e0"
          strokeWidth="10"
          opacity="0.7"
        />
      </g>

      <ellipse cx="600" cy="100" rx="260" ry="120" fill="url(#swirl-glow)" />

      <g fill="#ffffff" opacity="0.9">
        {[
          [80, 40], [150, 120], [240, 60], [330, 150], [420, 40],
          [500, 120], [560, 60], [700, 40], [740, 150], [380, 90],
        ].map(([cx, cy], i) => (
          <g key={i} transform={`translate(${cx} ${cy})`}>
            <path
              d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z"
              opacity={0.75}
            />
            <circle r="1" opacity={0.9} />
          </g>
        ))}
      </g>
    </svg>
  );
}

const PROFESSIONS = [
  {
    name: 'Backend Developer',
    summary: 'Серверная логика, API, базы данных и работа с инфраструктурой.',
    questions: [
      'HTTP, REST, статусы и идемпотентность',
      'SQL, индексы, транзакции и ORM',
      'асинхронность, очереди и кэширование',
    ],
    skills: ['Python / Go / Java', 'PostgreSQL', 'Docker', 'API design'],
  },
  {
    name: 'Frontend Developer',
    summary: 'Интерфейсы, состояние приложения, доступность и производительность в браузере.',
    questions: [
      'React / Vue / Angular и жизненный цикл компонентов',
      'CSS, адаптивность, доступность (a11y)',
      'работа с сетью, кэш и оптимизация загрузки',
    ],
    skills: ['TypeScript', 'React', 'Tailwind / CSS', 'Vite / Webpack'],
  },
  {
    name: 'Data Analyst',
    summary: 'Сбор, очистка и интерпретация данных, метрики и визуализация.',
    questions: [
      'SQL: JOIN, агрегации, оконные функции',
      'статистика: гипотезы, доверительные интервалы',
      'продуктовые метрики и A/B-тесты',
    ],
    skills: ['SQL', 'Python / pandas', 'BI-инструменты', 'статистика'],
  },
  {
    name: 'DevOps Engineer',
    summary: 'CI/CD, контейнеризация, облака и надёжность сервисов.',
    questions: [
      'Docker и оркестрация (Kubernetes)',
      'CI/CD-пайплайны и секреты',
      'мониторинг, логирование, инциденты',
    ],
    skills: ['Linux', 'Docker / K8s', 'CI/CD', 'облака'],
  },
  {
    name: 'Fullstack Developer',
    summary: 'И клиент, и сервер: от интерфейса до базы данных и деплоя.',
    questions: [
      'сквозные сценарии: фронт + API + БД',
      'выбор между монолитом и сервисами',
      'отладка и производительность по всему стеку',
    ],
    skills: ['TypeScript', 'Python / Node.js', 'SQL', 'Docker'],
  },
];

const ORNAMENT = '──✶⋆.˚꩜ .ᐟ˙⋆✶──';

export function LandingPage({ isAuth }: { isAuth: boolean }) {
  const [openProfession, setOpenProfession] = useState<string | null>(null);

  const toggleProfession = (name: string) => {
    setOpenProfession((prev) => (prev === name ? null : name));
  };

  return (
    <div className="pb-16">
      <div className="relative h-52 w-full overflow-hidden border-b border-line bg-gradient-to-r from-[#f3efe6] via-[#ebe4d5] to-[#e2d8c5]">
        <SwirlBackground />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-canvas/80 to-transparent" />
        <div className="pointer-events-none absolute inset-4 rounded-[1rem] border border-white/40" />
      </div>

      <div className="max-w-3xl mx-auto px-8 -mt-12 space-y-10">
        <div className="relative rounded-card bg-panel border border-line shadow-card p-8">
          <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
          <div className="relative space-y-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                <Target className="w-5 h-5" />
              </span>
              <span className="text-xs uppercase tracking-[0.2em] text-muted">
                Interview Space
              </span>
            </div>

            <h1 className="font-hand text-5xl leading-none text-ink">
              Подготовка к собеседованиям
            </h1>

            <p className="text-lg text-muted leading-relaxed max-w-2xl">
              Спокойное рабочее пространство для тренировки технических и поведенческих интервью с разбором ответов от ИИ.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              {isAuth ? (
                <Link
                  to="/dashboard"
                  className="bg-accent hover:opacity-90 text-white px-5 py-2 rounded-md text-sm font-medium transition"
                >
                  Открыть личный кабинет →
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="bg-accent hover:opacity-90 text-white px-5 py-2 rounded-md text-sm font-medium transition"
                  >
                    Создать профиль бесплатно
                  </Link>
                  <Link
                    to="/login"
                    className="bg-white/70 hover:bg-white text-ink px-5 py-2 rounded-md text-sm font-medium border border-line transition"
                  >
                    Войти в аккаунт
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="rounded-card bg-accent-soft p-5 flex items-start gap-3 text-sm leading-relaxed">
          <Lightbulb className="w-5 h-5 shrink-0 text-accent mt-0.5" />
          <div className="space-y-2">
            <p className="font-semibold text-ink">
              Если каждый раз, думая о собеседовании, вы в смятении:
            </p>
            <ul className="list-disc list-inside text-ink/90 space-y-1">
              <li>каких вопросов мне ожидать?</li>
              <li>насколько полно и понятно звучат мои ответы со стороны?</li>
              <li>как правильно вести себя?</li>
            </ul>
            <p className="text-ink/80">
              Забываете всё, что пытаетесь запомнить, и это вызывает стресс? Хочется, чтобы всё необходимое для подготовки было в одном месте — наша платформа поможет.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="flex-1 h-px bg-line" />
          <span className="text-rose text-lg leading-none">✦</span>
          <span className="flex-1 h-px bg-line" />
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-ink">Как устроена подготовка на нашей платформе</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative p-5 rounded-card bg-white/60 border border-line shadow-card">
              <div className="pointer-events-none absolute inset-1.5 rounded-[0.55rem] border border-line/60" />
              <div className="relative space-y-3">
                <p className="text-accent text-base leading-none tracking-wide select-none" aria-hidden="true">
                  {ORNAMENT}
                </p>
                <p className="text-sm text-ink leading-relaxed">
                  Выбирайте стандартный трек по профессии или вставьте описание реальной вакансии с HH — вопросы подберутся под требования.
                </p>
              </div>
            </div>

            <div className="relative p-5 rounded-card bg-white/60 border border-line shadow-card">
              <div className="pointer-events-none absolute inset-1.5 rounded-[0.55rem] border border-line/60" />
              <div className="relative space-y-3">
                <p className="text-rose text-base leading-none tracking-wide select-none" aria-hidden="true">
                  {ORNAMENT}
                </p>
                <p className="text-sm text-ink leading-relaxed">
                  ИИ разбирает каждый ответ по трём критериям — точность, полнота и ясность, — и показывает сильные и слабые стороны.
                </p>
              </div>
            </div>

            <div className="relative p-5 rounded-card bg-white/60 border border-line shadow-card">
              <div className="pointer-events-none absolute inset-1.5 rounded-[0.55rem] border border-line/60" />
              <div className="relative space-y-3">
                <p className="text-accent text-base leading-none tracking-wide select-none" aria-hidden="true">
                  {ORNAMENT}
                </p>
                <p className="text-sm text-ink leading-relaxed">
                  Получайте баллы за ежедневный визит и высокие оценки, а в итоговом отчёте — рекомендации, что подтянуть.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-ink">Доступные направления</h3>
          <p className="text-sm text-muted">
            Нажмите на направление, чтобы посмотреть, что обычно спрашивают и какие навыки важны.
          </p>
          <div className="flex flex-wrap gap-2 text-sm">
            {PROFESSIONS.map((role) => {
              const isOpen = openProfession === role.name;
              return (
                <button
                  key={role.name}
                  type="button"
                  onClick={() => toggleProfession(role.name)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border transition cursor-pointer ${
                    isOpen
                      ? 'bg-accent-soft border-accent/40 text-accent font-medium'
                      : 'bg-white/70 border-line text-ink hover:border-accent/40 hover:text-accent'
                  }`}
                >
                  <span>{role.name}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
              );
            })}
          </div>

          {PROFESSIONS.filter((r) => r.name === openProfession).map((role) => (
            <div
              key={role.name}
              className="relative rounded-card bg-panel border border-line shadow-card p-6 mt-4"
            >
              <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
              <div className="relative space-y-4">
                <div>
                  <h4 className="text-xl font-bold text-ink">{role.name}</h4>
                  <p className="text-sm text-muted mt-1">{role.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="rounded-card bg-white/60 border border-line p-4 space-y-2">
                    <p className="font-semibold text-ink">Что обычно спрашивают</p>
                    <ul className="space-y-1.5">
                      {role.questions.map((q, i) => (
                        <li key={i} className="text-muted flex items-start gap-2">
                          <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                          <span>{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-card bg-rose-soft p-4 space-y-2">
                    <p className="font-semibold text-ink">На что обратить внимание</p>
                    <div className="flex flex-wrap gap-1.5">
                      {role.skills.map((s) => (
                        <span
                          key={s}
                          className="px-2 py-0.5 rounded-full bg-white/70 border border-line text-xs text-ink"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
