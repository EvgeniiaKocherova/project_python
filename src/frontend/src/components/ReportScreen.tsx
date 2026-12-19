import { Briefcase } from 'lucide-react';
import type { Report } from '../types/database';

interface Props {
  report: Report;
  onRestart: () => void;
}

export function ReportScreen({ report, onRestart }: Props) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <h1 className="text-2xl font-bold">Итоговый отчёт</h1>
          <p className="text-slate-500 text-sm">{report.summary}</p>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-indigo-600">{report.overall_score}/10</div>
          <div className="text-xs font-medium text-emerald-600">
            +{report.points_awarded} баллов начислено!
          </div>
        </div>
      </div>

      <div>
        <h3 className="font-semibold mb-2 flex items-center gap-2">
          <Briefcase className="w-4 h-4 text-indigo-600" />
          Рекомендации по итогам интервью:
        </h3>
        <div className="space-y-1.5 text-sm text-slate-700 bg-slate-50 p-4 rounded-xl">
          {report.recommendations.map((rec, idx) => (
            <p key={idx}>• {rec}</p>
          ))}
        </div>
      </div>

      <button
        onClick={onRestart}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-medium cursor-pointer"
      >
        Пройти ещё одно собеседование
      </button>
    </div>
  );
}
