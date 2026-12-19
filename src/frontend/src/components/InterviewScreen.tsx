import { CheckCircle2 } from 'lucide-react';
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
    <div className="space-y-6">
      <div className="flex justify-between items-center text-sm text-slate-500">
        <span>Вопрос {p.currentIdx + 1} из {p.questions.length}</span>
        <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md font-medium">
          {q.question_type}
        </span>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-4">
        <h2 className="text-xl font-semibold">{q.question_text}</h2>
        <textarea
          rows={4}
          disabled={Boolean(q.evaluation) || p.loading}
          value={q.answer_text ?? p.answerDraft}
          onChange={(e) => p.setAnswerDraft(e.target.value)}
          placeholder="Напишите ваш ответ здесь..."
          className="w-full border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100"
        />
        {!q.evaluation && (
          <button
            onClick={p.onSubmitAnswer}
            disabled={p.loading || !p.answerDraft.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white px-5 py-2.5 rounded-xl font-medium transition cursor-pointer"
          >
            {p.loading ? 'ИИ оценивает ответ...' : 'Отправить ответ'}
          </button>
        )}
      </div>

      {q.evaluation && (
        <div className="bg-white rounded-2xl shadow-sm border border-emerald-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-bold text-lg text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Оценка ИИ: {q.evaluation.score} / 10
            </span>
            <span className="text-xs text-slate-500">
              Точность: {q.evaluation.correctness} | Полнота: {q.evaluation.completeness} | Ясность: {q.evaluation.clarity}
            </span>
          </div>

          <p className="text-slate-700 text-sm">{q.evaluation.feedback}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-emerald-50 p-3 rounded-xl text-emerald-800">
              <p className="font-semibold mb-1">Сильные стороны:</p>
              {q.evaluation.strengths.map((s, i) => <p key={i}>• {s}</p>)}
            </div>
            <div className="bg-amber-50 p-3 rounded-xl text-amber-800">
              <p className="font-semibold mb-1">Что улучшить:</p>
              {q.evaluation.weaknesses.map((w, i) => <p key={i}>• {w}</p>)}
            </div>
          </div>

          <div className="flex justify-end pt-2">
            {p.currentIdx < p.questions.length - 1 ? (
              <button
                onClick={p.onNext}
                className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-medium cursor-pointer"
              >
                Следующий вопрос →
              </button>
            ) : (
              <button
                onClick={p.onFinish}
                disabled={!p.allAnswered || p.loading}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-medium cursor-pointer"
              >
                {p.loading ? 'Формируем отчёт...' : 'Завершить собеседование'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
