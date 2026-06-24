import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useDailyGoals, useGoalRecordsRange } from '../../hooks/useGoals';
import { Card, SectionTitle } from '../../components/shared/UI';
import { formatDate } from '../../lib/utils';

const MONTHS_ES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const DAYS_ES = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sa', 'Do'];

function dayPct(pct: number): string {
  if (pct === 100) return 'bg-emerald-600 text-white';
  if (pct >= 75) return 'bg-emerald-800/70 text-emerald-200';
  if (pct >= 50) return 'bg-amber-800/70 text-amber-200';
  if (pct > 0) return 'bg-red-900/70 text-red-200';
  return 'bg-gray-800 text-gray-600';
}

export function GoalsCalendar() {
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const { goals } = useDailyGoals();

  const from = `${year}-${String(month + 1).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month + 1, 0).getDate();
  const to = `${year}-${String(month + 1).padStart(2, '0')}-${lastDay}`;

  const { records } = useGoalRecordsRange(from, to);

  const calendarData = useMemo(() => {
    const map: Record<string, { completed: number; total: number; goals: { id: string; done: boolean; obs: string }[] }> = {};
    for (let d = 1; d <= lastDay; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayOfWeek = new Date(dateStr).getDay() || 7;
      const applicable = goals.filter((g) => g.activa && (g.dias_semana.length === 0 || g.dias_semana.includes(dayOfWeek)));
      const dayRecords = records.filter((r) => r.fecha === dateStr);
      const completed = dayRecords.filter((r) => r.completada).length;
      map[dateStr] = {
        completed,
        total: applicable.length,
        goals: applicable.map((g) => {
          const rec = dayRecords.find((r) => r.goal_id === g.id);
          return { id: g.id, done: rec?.completada ?? false, obs: rec?.observacion || '' };
        }),
      };
    }
    return map;
  }, [records, goals, year, month, lastDay]);

  const firstDayOfMonth = new Date(year, month, 1).getDay() || 7; // 1=Lun
  const emptyCells = firstDayOfMonth - 1;

  const prevMonth = () => {
    if (month === 0) { setYear(y => y - 1); setMonth(11); }
    else setMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (month === 11) { setYear(y => y + 1); setMonth(0); }
    else setMonth(m => m + 1);
  };

  const selectedData = selectedDay ? calendarData[selectedDay] : null;
  const selectedGoals = selectedDay && selectedData
    ? goals.filter((g) => {
        const dow = new Date(selectedDay).getDay() || 7;
        return g.activa && (g.dias_semana.length === 0 || g.dias_semana.includes(dow));
      })
    : [];

  return (
    <div>
      <SectionTitle>Calendario de Metas</SectionTitle>

      <Card className="mb-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors">
            <ChevronLeft size={18} />
          </button>
          <h3 className="font-semibold text-white">{MONTHS_ES[month]} {year}</h3>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-gray-700 text-gray-400 hover:text-white transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Días de semana */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {DAYS_ES.map((d) => (
            <div key={d} className="text-center text-xs text-gray-600 font-medium py-1">{d}</div>
          ))}
        </div>

        {/* Días del mes */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: emptyCells }, (_, i) => <div key={`e${i}`} />)}
          {Array.from({ length: lastDay }, (_, i) => {
            const d = i + 1;
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
            const data = calendarData[dateStr];
            const pct = data && data.total > 0 ? (data.completed / data.total) * 100 : 0;
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            const isSelected = dateStr === selectedDay;

            return (
              <button
                key={d}
                onClick={() => setSelectedDay(dateStr === selectedDay ? null : dateStr)}
                className={`aspect-square flex flex-col items-center justify-center rounded-lg text-xs font-medium transition-all ${
                  data?.total === 0 ? 'bg-gray-800/50 text-gray-700' : dayPct(pct)
                } ${isToday ? 'ring-2 ring-indigo-500' : ''} ${isSelected ? 'ring-2 ring-white' : ''} hover:opacity-90`}
                title={data?.total > 0 ? `${data.completed}/${data.total} metas` : 'Sin metas'}
              >
                {d}
                {data?.total > 0 && (
                  <span className="text-[8px] mt-0.5 opacity-70">{Math.round(pct)}%</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Leyenda */}
        <div className="flex flex-wrap gap-3 mt-4 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-600" />100%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-800/70" />75-99%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-800/70" />50-74%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-900/70" />&lt;50%</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-800" />Sin metas</span>
        </div>
      </Card>

      {/* Detalle del día seleccionado */}
      {selectedDay && selectedData && (
        <Card>
          <h3 className="font-semibold text-white mb-3">{formatDate(selectedDay)}</h3>
          <p className="text-sm text-gray-400 mb-3">
            {selectedData.completed} de {selectedData.total} metas completadas
          </p>
          <div className="space-y-2">
            {selectedGoals.map((g) => {
              const rec = selectedData.goals.find((r) => r.id === g.id);
              return (
                <div key={g.id} className="flex items-center gap-3 py-1.5">
                  <span className={rec?.done ? 'text-emerald-400' : 'text-gray-600'}>
                    {rec?.done ? '✓' : '○'}
                  </span>
                  <span className={`text-sm ${rec?.done ? 'text-emerald-300' : 'text-gray-400'}`}>{g.nombre}</span>
                  {rec?.obs && (
                    <span className="text-xs text-gray-600 italic ml-auto">{rec.obs}</span>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
