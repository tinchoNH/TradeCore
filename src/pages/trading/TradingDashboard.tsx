import { useMemo } from 'react';
import { AlertTriangle, Calendar } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid, PieChart, Pie, Cell
} from 'recharts';
import { useTrades } from '../../hooks/useTrading';
import { StatCard, Card, SectionTitle } from '../../components/shared/UI';
import { formatNumber, signClass } from '../../lib/utils';
const fmtUSD = (v: unknown) => `$${formatNumber(Number(v ?? 0))}`;

const EMOTION_EMOJI: Record<string, string> = {
  Sereno: '😌', Ansioso: '😰', Confiado: '😎', Dudando: '🤔',
  Sobreexcitado: '🤩', Cansado: '😴', Enfocado: '🎯', Frustrado: '😤',
};

const today = new Date();
const monthStart = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
const thirtyAgo = new Date(today.getTime() - 30 * 864e5).toISOString().split('T')[0];

export function TradingDashboard() {
  const { trades } = useTrades();

  const stats = useMemo(() => {
    if (!trades.length) return null;

    const total = trades.reduce((s, t) => s + t.resultado_neto_usd, 0);
    const monthTrades = trades.filter((t) => t.fecha >= monthStart);
    const monthTotal = monthTrades.reduce((s, t) => s + t.resultado_neto_usd, 0);

    const last30 = trades.filter((t) => t.fecha >= thirtyAgo);
    const winners = last30.filter((t) => t.resultado_tipo === 'Profit');
    const winRate = last30.length > 0 ? (winners.length / last30.length) * 100 : 0;

    const avgWin = winners.length > 0 ? winners.reduce((s, t) => s + t.resultado_neto_usd, 0) / winners.length : 0;
    const losers = last30.filter((t) => t.resultado_tipo === 'Stop');
    const avgLoss = losers.length > 0 ? losers.reduce((s, t) => s + t.resultado_neto_usd, 0) / losers.length : 0;

    // Racha actual
    let streak = 0;
    let streakType = '';
    for (const t of trades) {
      if (streak === 0) { streakType = t.resultado_tipo; streak = 1; }
      else if (t.resultado_tipo === streakType) streak++;
      else break;
    }
    void total; void streakType;

    // Curva de equity
    let cumulative = 0;
    const equity = [...trades].reverse().map((t) => {
      cumulative += t.resultado_neto_usd;
      return { fecha: t.fecha, equity: cumulative };
    });

    // Por día (últimos 30)
    const byDay: Record<string, number> = {};
    last30.forEach((t) => {
      byDay[t.fecha] = (byDay[t.fecha] || 0) + t.resultado_neto_usd;
    });
    const dailyBars = Object.entries(byDay).sort().map(([fecha, result]) => ({ fecha: fecha.slice(5), result }));

    // Por sentimiento PRE
    const bySentPre: Record<string, { total: number; wins: number; count: number }> = {};
    trades.forEach((t) => {
      if (!t.sentimiento_pre) return;
      if (!bySentPre[t.sentimiento_pre]) bySentPre[t.sentimiento_pre] = { total: 0, wins: 0, count: 0 };
      bySentPre[t.sentimiento_pre].total += t.resultado_neto_usd;
      bySentPre[t.sentimiento_pre].count++;
      if (t.resultado_tipo === 'Profit') bySentPre[t.sentimiento_pre].wins++;
    });
    const sentimentData = Object.entries(bySentPre).map(([name, v]) => ({
      name: `${EMOTION_EMOJI[name] || ''} ${name}`,
      promedio: v.count > 0 ? v.total / v.count : 0,
      winRate: v.count > 0 ? (v.wins / v.count) * 100 : 0,
    }));

    // Donut resultado
    const profit = trades.filter((t) => t.resultado_tipo === 'Profit').length;
    const stop = trades.filter((t) => t.resultado_tipo === 'Stop').length;
    const be = trades.filter((t) => t.resultado_tipo === 'Breakeven').length;
    const donut = [
      { name: 'Profit', value: profit },
      { name: 'Stop', value: stop },
      { name: 'BE', value: be },
    ].filter((d) => d.value > 0);

    // Comportamiento
    const revengePct = trades.length > 0 ? (trades.filter((t) => t.revenge_trade).length / trades.length) * 100 : 0;
    const sobreoperoPct = trades.length > 0 ? (trades.filter((t) => t.sobreopero).length / trades.length) * 100 : 0;
    const siguioPct = trades.length > 0 ? (trades.filter((t) => t.siguio_el_plan).length / trades.length) * 100 : 0;

    return {
      total, monthTotal, winRate, avgWin, avgLoss,
      streak, streakType, equity, dailyBars, sentimentData, donut,
      monthCount: monthTrades.length, revengePct, sobreoperoPct, siguioPct,
    };
  }, [trades]);

  // Calendario mensual
  const calendarDays = useMemo(() => {
    const year = today.getFullYear();
    const month = today.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayTrades = trades.filter((t) => t.fecha === dateStr);
      const result = dayTrades.reduce((s, t) => s + t.resultado_neto_usd, 0);
      const hasRevenge = dayTrades.some((t) => t.revenge_trade);
      const hasSobre = dayTrades.some((t) => t.sobreopero);
      days.push({ d, dateStr, trades: dayTrades.length, result, hasRevenge, hasSobre });
    }
    return days;
  }, [trades]);

  return (
    <div>
      <SectionTitle>Dashboard de Trading</SectionTitle>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <StatCard label="P&L histórico neto" value={`$${formatNumber(stats?.total ?? 0)}`} valueClass={stats ? signClass(stats.total) : ''} />
        <StatCard label="P&L del mes" value={`$${formatNumber(stats?.monthTotal ?? 0)}`} valueClass={stats ? signClass(stats.monthTotal) : ''} />
        <StatCard label="Win rate (30d)" value={`${formatNumber(stats?.winRate ?? 0, 1)}%`} />
        <StatCard label="Avg. ganancia" value={`$${formatNumber(stats?.avgWin ?? 0)}`} valueClass="text-emerald-400" />
        <StatCard label="Avg. pérdida" value={`$${formatNumber(stats?.avgLoss ?? 0)}`} valueClass="text-red-400" />
        <StatCard label="Trades del mes" value={String(stats?.monthCount ?? 0)} />
      </div>

      {/* Alertas de comportamiento */}
      {stats && (stats.revengePct > 0 || stats.sobreoperoPct > 0) && (
        <div className="mb-6 space-y-2">
          {stats.revengePct > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-900/30 border border-red-800 text-red-300 text-sm">
              <AlertTriangle size={14} />
              <strong>Atención:</strong> {formatNumber(stats.revengePct, 1)}% de tus trades del historial fueron revenge trades.
            </div>
          )}
          {stats.sobreoperoPct > 0 && (
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-amber-900/30 border border-amber-800 text-amber-300 text-sm">
              <AlertTriangle size={14} />
              {formatNumber(stats.sobreoperoPct, 1)}% de los trades registraron sobreoperar.
            </div>
          )}
        </div>
      )}

      {/* Panel comportamiento */}
      {stats && (
        <div className="grid grid-cols-3 gap-3 mb-6">
          <Card className="text-center">
            <p className="text-xs text-gray-500 mb-1">Siguió el plan</p>
            <p className="text-2xl font-bold text-emerald-400">{formatNumber(stats.siguioPct, 0)}%</p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-gray-500 mb-1">Revenge trades</p>
            <p className={`text-2xl font-bold ${stats.revengePct > 0 ? 'text-red-400' : 'text-gray-500'}`}>
              {formatNumber(stats.revengePct, 0)}%
            </p>
          </Card>
          <Card className="text-center">
            <p className="text-xs text-gray-500 mb-1">Sobreoperar</p>
            <p className={`text-2xl font-bold ${stats.sobreoperoPct > 0 ? 'text-amber-400' : 'text-gray-500'}`}>
              {formatNumber(stats.sobreoperoPct, 0)}%
            </p>
          </Card>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* Equity curve */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-3">Curva de equity acumulada (USD)</p>
          {(stats?.equity.length ?? 0) > 1 ? (
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={stats!.equity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="fecha" tick={{ fill: '#6b7280', fontSize: 9 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={fmtUSD} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Line type="monotone" dataKey="equity" stroke="#6366f1" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">Sin suficientes datos</p>}
        </Card>

        {/* Resultado por día */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-3">Resultado neto por día (últimos 30d)</p>
          {(stats?.dailyBars.length ?? 0) > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={stats!.dailyBars}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="fecha" tick={{ fill: '#6b7280', fontSize: 9 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} />
                <Tooltip formatter={fmtUSD} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Bar dataKey="result" radius={[3, 3, 0, 0]} fill="#6366f1"
                  label={false}
                  // Color condicional
                >
                  {(stats?.dailyBars ?? []).map((d, i) => (
                    <Cell key={i} fill={d.result >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">Sin datos</p>}
        </Card>

        {/* Donut resultado */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-3">Distribución de resultados</p>
          {(stats?.donut.length ?? 0) > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={stats!.donut} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                  {stats!.donut.map((d, i) => (
                    <Cell key={i} fill={d.name === 'Profit' ? '#10b981' : d.name === 'Stop' ? '#ef4444' : '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-12">Sin trades</p>}
          <div className="flex justify-center gap-4 mt-2">
            {(stats?.donut ?? []).map((d) => (
              <span key={d.name} className="flex items-center gap-1.5 text-xs text-gray-400">
                <span className={`w-2 h-2 rounded-full ${d.name === 'Profit' ? 'bg-emerald-500' : d.name === 'Stop' ? 'bg-red-500' : 'bg-gray-500'}`} />
                {d.name}: {d.value}
              </span>
            ))}
          </div>
        </Card>

        {/* Resultado por sentimiento PRE */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-3">Promedio resultado por sentimiento PRE</p>
          {(stats?.sentimentData.length ?? 0) > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stats!.sentimentData} layout="vertical">
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                <YAxis type="category" dataKey="name" width={130} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip formatter={fmtUSD} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Bar dataKey="promedio" radius={[0, 4, 4, 0]}>
                  {(stats?.sentimentData ?? []).map((d, i) => (
                    <Cell key={i} fill={d.promedio >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-12">Sin datos</p>}
        </Card>
      </div>

      {/* Calendario mensual */}
      <Card>
        <p className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2"><Calendar size={14} /> Calendario del mes</p>
        <div className="grid grid-cols-7 gap-1 text-center">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
            <div key={d} className="text-xs text-gray-600 pb-1">{d}</div>
          ))}
          {calendarDays.map((day) => (
            <div
              key={day.d}
              className={`aspect-square flex flex-col items-center justify-center rounded text-xs font-medium transition-colors ${
                day.trades === 0 ? 'bg-gray-800 text-gray-600' :
                day.result > 0 ? 'bg-emerald-900/60 text-emerald-300' :
                'bg-red-900/60 text-red-300'
              }`}
              title={day.trades > 0 ? `${day.trades} trades | $${formatNumber(day.result)}` : 'Sin operaciones'}
            >
              <span>{day.d}</span>
              {day.hasRevenge && <span title="Revenge trade">⚠</span>}
            </div>
          ))}
        </div>
        <div className="flex gap-4 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-900/60" />Ganador</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-900/60" />Perdedor</span>
          <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-gray-800" />Sin operaciones</span>
          <span className="flex items-center gap-1">⚠ Revenge trade</span>
        </div>
      </Card>
    </div>
  );
}
