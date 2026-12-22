import { CheckCircle2, Lightbulb, Sparkles } from 'lucide-react';
import type { InterviewQuestion } from '../types/database';

interface Props {
  questions: InterviewQuestion[];
  currentIdx: number;
  answerDraft: string;
  setAnswerDraft: (v: string) => void;
  loading: boolean;
  allAnswered: boolean;
  onSubmitAnswer: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export function InterviewScreen(p: Props) {
  const q = p.questions[p.currentIdx];
  if (!q) return null;

  return (
    <div className="py-10 space-y-8">
      <div className="flex items-center justify-between text-xs text-muted border-b border-line pb-3">
        <span>Вопрос {p.currentIdx + 1} из {p.questions.length}</span>
        <span className="px-2 py-0.5 bg-white/70 border border-line text-ink rounded-full font-medium">
          {q.question_type}
        </span>
      </div>

      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-ink leading-snug">{q.question_text}</h2>

        <textarea
          rows={5}
          disabled={Boolean(q.evaluation) || p.loading}
          value={q.answer_text ?? p.answerDraft}
          onChange={(e) => p.setAnswerDraft(e.target.value)}
          placeholder="Введите ваш развёрнутый ответ..."
          className="w-full border border-line bg-white/70 focus:bg-white focus:outline-none focus:border-accent rounded-card p-3.5 text-sm leading-relaxed text-ink placeholder:text-muted/70 disabled:text-muted"
        />

        {!q.evaluation && (
          <button
            onClick={p.onSubmitAnswer}
            disabled={p.loading || !p.answerDraft.trim()}
            className="bg-accent hover:opacity-90 disabled:bg-line disabled:text-muted text-white px-5 py-2 rounded-md text-sm font-medium transition cursor-pointer"
          >
            {p.loading ? 'ИИ анализирует ответ...' : 'Отправить ответ'}
          </button>
        )}
      </div>

      {q.evaluation && (
        <div className="space-y-5 pt-2">
          {/* Оценка ИИ */}
          <div className="rounded-card bg-accent-soft p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-bold text-base text-ink">
                <Sparkles className="w-4 h-4 text-accent" />
                Оценка ИИ: {q.evaluation.score} / 10
              </span>
              <span className="text-xs text-muted">
                Точность: {q.evaluation.correctness} • Полнота: {q.evaluation.completeness} • Ясность: {q.evaluation.clarity}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-ink">{q.evaluation.feedback}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="rounded-card bg-white/60 border border-line p-4 space-y-2">
              <p className="font-semibold text-ink inline-flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-accent" />
                Сильные стороны
              </p>
              {q.evaluation.strengths.map((s, i) => (
                <p key={i} className="text-muted flex items-start gap-2">
                  <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-accent shrink-0" />
                  <span>{s}</span>
                </p>
              ))}
            </div>
            <div className="rounded-card bg-rose-soft p-4 space-y-2">
              <p className="font-semibold text-ink inline-flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-rose" />
                Что улучшить
              </p>
              {q.evaluation.weaknesses.map((w, i) => (
                <p key={i} className="text-ink/80 flex items-start gap-2">
                  <span className="mt-1.5 inline-block h-1.5 w-1.5 rounded-full bg-rose shrink-0" />
                  <span>{w}</span>
                </p>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            {p.currentIdx < p.questions.length - 1 ? (
              <button
                onClick={p.onNext}
                className="bg-ink hover:opacity-90 text-white px-5 py-2 rounded-md text-sm font-medium cursor-pointer transition"
              >
                Следующий вопрос →
              </button>
            ) : (
              <button
                onClick={p.onFinish}
                disabled={!p.allAnswered || p.loading}
                className="bg-accent hover:opacity-90 disabled:opacity-50 text-white px-5 py-2 rounded-md text-sm font-medium cursor-pointer transition"
              >
                {p.loading ? 'Формируем отчёт...' : 'Завершить и получить отчёт'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
