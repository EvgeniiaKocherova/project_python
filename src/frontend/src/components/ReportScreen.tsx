import { ClipboardList, PartyPopper } from 'lucide-react';
import type { Report } from '../types/database';

interface Props {
  report: Report;
  onRestart: () => void;
}

export function ReportScreen({ report, onRestart }: Props) {
  return (
    <div className="py-10 space-y-8">
      {/* Шапка-открытка */}
      <div className="relative rounded-card bg-panel border border-line shadow-card p-8">
        <div className="pointer-events-none absolute inset-2 rounded-[0.6rem] border border-line/70" />
        <div className="relative space-y-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
              <ClipboardList className="w-4 h-4" />
            </span>
            <span className="text-xs uppercase tracking-[0.2em] text-muted">
              Итоги сессии
            </span>
          </div>

          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h1 className="font-hand text-5xl leading-none text-ink">
              Итоговый отчёт
            </h1>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wider text-muted">Оценка</p>
              <p className="text-4xl font-bold text-accent">
                {report.overall_score}
                <span className="text-lg text-muted font-medium"> / 10</span>
              </p>
            </div>
          </div>

          <p className="text-sm text-muted leading-relaxed max-w-2xl">
            {report.summary}
          </p>
        </div>
      </div>

      {/* Callout с баллами */}
      <div className="rounded-card bg-accent-soft text-ink p-4 flex items-start gap-3 text-sm">
        <PartyPopper className="w-5 h-5 shrink-0 text-accent mt-0.5" />
        <p>
          Собеседование завершено. На ваш баланс начислено{' '}
          <span className="font-semibold text-accent">+{report.points_awarded}</span>{' '}
          баллов.
        </p>
      </div>

      {/* Рекомендации */}
      <section className="space-y-3">
        <div className="flex items-center gap-3">
          <h2 className="font-semibold text-base text-ink">Рекомендации по итогам сессии</h2>
          <span className="flex-1 h-px bg-line" />
        </div>

        <ul className="space-y-2">
          {report.recommendations.map((rec, idx) => (
            <li
              key={idx}
              className="flex items-start gap-3 rounded-card bg-white/60 border border-line px-4 py-3 text-sm leading-relaxed"
            >
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-soft text-rose text-xs font-semibold">
                {idx + 1}
              </span>
              <span className="text-ink">{rec}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="flex items-center gap-4">
        <span className="flex-1 h-px bg-line" />
        <span className="text-rose text-lg leading-none">✦</span>
        <span className="flex-1 h-px bg-line" />
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={onRestart}
          className="bg-accent hover:opacity-90 text-white px-5 py-2 rounded-md text-sm font-medium cursor-pointer transition"
        >
          Пройти ещё одно собеседование
        </button>
      </div>
    </div>
  );
}
