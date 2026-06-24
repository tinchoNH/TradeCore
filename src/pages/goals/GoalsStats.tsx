import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { useDailyGoals, useGoalRecordsRange } from '../../hooks/useGoals';
import { useTrades } from '../../hooks/useTrading';
import { Card, SectionTitle, StatCard } from '../../components/shared/UI';
import { formatNumber } from '../../lib/utils';
const fmtUSD = (v: unknown) => `${formatNumber(Number(v ?? 0))}%`;

const ninetyAgo = new Date(Date.now() - 90 * 864e5).toISOString().split('T')[0];
const today = new Date().toISOString().split('T')[0];

export function GoalsStats() {
  const { goals } = useDailyGoals();
  const { records } = useGoalRecordsRange(ninetyAgo, today);
  const { trades } = useTrades({ from: ninetyAgo, to: today });

  // Estadísticas por meta
  const goalStats = useMemo(() => {
    return goals.filter((g) => g.activa).map((goal) => {
      const goalRecords = records.filter((r) => r.goal_id === goal.id);
      const doneRecords = goalRecords.filter((r) => r.completada);
      const pct = goalRecords.length > 0 ? (doneRecords.length / goalRecords.length) * 100 : 0;

      // Racha actual
      let streak = 0;
      const sortedRecords = [...goalRecords].sort((a, b) => b.fecha.localeCompare(a.fecha));
      for (const r of sortedRecords) {
        if (r.completada) streak++;
        else break;
      }

      // Racha máxima
      let maxStreak = 0, cur = 0;
      [...goalRecords].sort((a, b) => a.fecha.localeCompare(b.fecha)).forEach((r) => {
        if (r.completada) { cur++; maxStreak = Math.max(maxStreak, cur); }
        else cur = 0;
      });

      return { ...goal, pct, streak, maxStreak, total: goalRecords.length, done: doneRecords.length };
    });
  }, [goals, records]);

  // Promedio de metas completadas por día
  const uniqueDates = Array.from(new Set(records.map((r) => r.fecha)));
  const avgPerDay = uniqueDates.length > 0
    ? uniqueDates.reduce((sum, date) => {
        const dayDone = records.filter((r) => r.fecha === date && r.completada).length;
        return sum + dayDone;
      }, 0) / uniqueDates.length
    : 0;

  // Meta más cumplida y más fallada
  const bestGoal = goalStats.sort((a, b) => b.pct - a.pct)[0];
  const worstGoal = goalStats.sort((a, b) => a.pct - b.pct)[0];

  // Completitud semanal (últimas 8 semanas)
  const weeklyData = useMemo(() => {
    const weeks: { week: string; pct: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const weekEnd = new Date(Date.now() - i * 7 * 864e5);
      const weekStart = new Date(weekEnd.getTime() - 7 * 864e5);
      const ws = weekStart.toISOString().split('T')[0];
      const we = weekEnd.toISOString().split('T')[0];
      const weekRecs = records.filter((r) => r.fecha >= ws && r.fecha <= we);
      const done = weekRecs.filter((r) => r.completada).length;
      const pct = weekRecs.length > 0 ? (done / weekRecs.length) * 100 : 0;
      weeks.push({ week: `S${8 - i}`, pct });
    }
    return weeks;
  }, [records]);

  // Cruce con Trading
  const tradingCross = useMemo(() => {
    const daysWithAll: string[] = [];
    const daysWithout: string[] = [];

    uniqueDates.forEach((date) => {
      const dayGoals = goals.filter((g) => {
        const dow = new Date(date).getDay() || 7;
        return g.activa && (g.dias_semana.length === 0 || g.dias_semana.includes(dow));
      });
      if (dayGoals.length === 0) return;
      const done = records.filter((r) => r.fecha === date && r.completada).length;
      if (done === dayGoals.length) daysWithAll.push(date);
      else daysWithout.push(date);
    });

    const pnlWith = daysWithAll.reduce((s, d) => s + trades.filter((t) => t.fecha === d).reduce((ss, t) => ss + t.resultado_neto_usd, 0), 0);
    const pnlWithout = daysWithout.reduce((s, d) => s + trades.filter((t) => t.fecha === d).reduce((ss, t) => ss + t.resultado_neto_usd, 0), 0);
    const countWith = daysWithAll.length;
    const countWithout = daysWithout.length;

    return {
      avgWith: countWith > 0 ? pnlWith / countWith : 0,
      avgWithout: countWithout > 0 ? pnlWithout / countWithout : 0,
      countWith,
      countWithout,
    };
  }, [uniqueDates, goals, records, trades]);

  return (
    <div>
      <SectionTitle>Estadísticas de Hábitos</SectionTitle>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Promedio de metas/día" value={formatNumber(avgPerDay, 1)} />
        {bestGoal && <StatCard label="Meta más cumplida" value={bestGoal.nombre} sub={`${formatNumber(bestGoal.pct, 0)}% de completitud`} valueClass="text-sm text-emerald-400" />}
        {worstGoal && <StatCard label="Meta más fallada" value={worstGoal.nombre} sub={`${formatNumber(worstGoal.pct, 0)}% de completitud`} valueClass="text-sm text-red-400" />}
      </div>

      {/* Por meta */}
      <Card className="mb-4">
        <p className="text-sm font-medium text-gray-400 mb-4">Estadísticas por meta (últimos 90 días)</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left pb-2 text-gray-500 font-medium">Meta</th>
                <th className="text-right pb-2 text-gray-500 font-medium">Completitud</th>
                <th className="text-right pb-2 text-gray-500 font-medium">Racha actual</th>
                <th className="text-right pb-2 text-gray-500 font-medium">Racha máxima</th>
                <th className="text-right pb-2 text-gray-500 font-medium">Registros</th>
              </tr>
            </thead>
            <tbody>
              {[...goalStats].sort((a, b) => b.pct - a.pct).map((g) => (
                <tr key={g.id} className="border-b border-gray-700/50">
                  <td className="py-2 text-gray-300">{g.nombre}</td>
                  <td className="py-2 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-16 bg-gray-700 rounded-full h-1.5">
                        <div className={`h-1.5 rounded-full ${g.pct >= 75 ? 'bg-emerald-500' : g.pct >= 50 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${g.pct}%` }} />
                      </div>
                      <span className={`font-mono text-xs ${g.pct >= 75 ? 'text-emerald-400' : g.pct >= 50 ? 'text-amber-400' : 'text-red-400'}`}>
                        {formatNumber(g.pct, 0)}%
                      </span>
                    </div>
                  </td>
                  <td className="py-2 text-right font-mono text-indigo-400">{g.streak}d</td>
                  <td className="py-2 text-right font-mono text-gray-400">{g.maxStreak}d</td>
                  <td className="py-2 text-right text-gray-500">{g.done}/{g.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Completitud semanal */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-3">Completitud semanal (últimas 8 semanas)</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="week" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `${v}%`} domain={[0, 100]} />
              <Tooltip formatter={fmtUSD} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
              <Bar dataKey="pct" radius={[4, 4, 0, 0]}>
                {weeklyData.map((d, i) => <Cell key={i} fill={d.pct >= 75 ? '#10b981' : d.pct >= 50 ? '#f59e0b' : '#ef4444'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        {/* Cruce con trading */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-1">Cruce con Trading</p>
          <p className="text-xs text-indigo-400/80 mb-4">¿Cómo operás cuando completaste todas tus metas?</p>
          {tradingCross.countWith + tradingCross.countWithout > 0 ? (
            <div className="space-y-4">
              <div className="p-4 bg-emerald-900/20 border border-emerald-700/40 rounded-xl">
                <p className="text-xs text-emerald-400 mb-1">Días con 100% de metas ({tradingCross.countWith} días)</p>
                <p className={`text-2xl font-bold font-mono ${tradingCross.avgWith >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {tradingCross.avgWith >= 0 ? '+' : ''}${formatNumber(tradingCross.avgWith)} promedio
                </p>
              </div>
              <div className="p-4 bg-gray-700/30 border border-gray-600/40 rounded-xl">
                <p className="text-xs text-gray-400 mb-1">Días con metas incompletas ({tradingCross.countWithout} días)</p>
                <p className={`text-2xl font-bold font-mono ${tradingCross.avgWithout >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {tradingCross.avgWithout >= 0 ? '+' : ''}${formatNumber(tradingCross.avgWithout)} promedio
                </p>
              </div>
              {tradingCross.countWith > 0 && tradingCross.countWithout > 0 && (
                <p className="text-xs text-gray-500 text-center">
                  {tradingCross.avgWith > tradingCross.avgWithout
                    ? '✅ Operás mejor cuando completás tus hábitos.'
                    : '⚠️ No hay correlación clara todavía. Seguí registrando.'}
                </p>
              )}
            </div>
          ) : (
            <p className="text-gray-600 text-sm text-center py-8">
              Necesitás más datos de trading y metas para ver esta correlación.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
