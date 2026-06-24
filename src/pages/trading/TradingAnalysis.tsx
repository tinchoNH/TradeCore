import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { useTrades } from '../../hooks/useTrading';
import { Card, SectionTitle, StatCard } from '../../components/shared/UI';
import { formatNumber } from '../../lib/utils';
const fmtUSD = (v: unknown) => `$${formatNumber(Number(v ?? 0))}`;

const EMOTION_EMOJI: Record<string, string> = {
  Sereno: '😌', Ansioso: '😰', Confiado: '😎', Dudando: '🤔',
  Sobreexcitado: '🤩', Cansado: '😴', Enfocado: '🎯', Frustrado: '😤',
};

export function TradingAnalysis() {
  const { trades } = useTrades();

  const setupStats = useMemo(() => {
    const map: Record<string, { wins: number; losses: number; total: number; sum: number }> = {};
    trades.forEach((t) => {
      const s = t.setup || 'Sin setup';
      if (!map[s]) map[s] = { wins: 0, losses: 0, total: 0, sum: 0 };
      map[s].total++;
      map[s].sum += t.resultado_neto_usd;
      if (t.resultado_tipo === 'Profit') map[s].wins++;
      if (t.resultado_tipo === 'Stop') map[s].losses++;
    });
    return Object.entries(map).map(([setup, v]) => ({
      setup,
      winRate: v.total > 0 ? (v.wins / v.total) * 100 : 0,
      avgResult: v.total > 0 ? v.sum / v.total : 0,
      total: v.total,
      expectancy: v.total > 0 ? v.sum / v.total : 0,
    })).sort((a, b) => b.expectancy - a.expectancy);
  }, [trades]);

  const sentimentStats = useMemo(() => {
    const map: Record<string, { wins: number; total: number; sum: number }> = {};
    trades.forEach((t) => {
      const s = t.sentimiento_pre || 'Sin datos';
      if (!map[s]) map[s] = { wins: 0, total: 0, sum: 0 };
      map[s].total++;
      map[s].sum += t.resultado_neto_usd;
      if (t.resultado_tipo === 'Profit') map[s].wins++;
    });
    return Object.entries(map).map(([sent, v]) => ({
      name: `${EMOTION_EMOJI[sent] || ''} ${sent}`,
      winRate: v.total > 0 ? (v.wins / v.total) * 100 : 0,
      avgResult: v.total > 0 ? v.sum / v.total : 0,
      total: v.total,
    })).sort((a, b) => b.avgResult - a.avgResult);
  }, [trades]);

  const balanceCross = useMemo(() => {
    const cats = [
      { key: 'pos_profit', label: 'Bal. Positivo + Profit ✅', balance: 'Positivo', result: 'Profit', color: '#10b981' },
      { key: 'pos_stop', label: 'Bal. Positivo + Stop 💪', balance: 'Positivo', result: 'Stop', color: '#6366f1' },
      { key: 'neg_profit', label: 'Bal. Negativo + Profit ⚠️', balance: 'Negativo', result: 'Profit', color: '#f59e0b' },
      { key: 'neg_stop', label: 'Bal. Negativo + Stop 🔴', balance: 'Negativo', result: 'Stop', color: '#ef4444' },
    ];
    return cats.map((c) => ({
      ...c,
      count: trades.filter((t) => t.balance_emocional === c.balance && t.resultado_tipo === c.result).length,
    }));
  }, [trades]);

  const sessionStats = useMemo(() => {
    const map: Record<string, { sum: number; total: number; wins: number }> = {};
    trades.forEach((t) => {
      const s = t.sesion || 'Otra';
      if (!map[s]) map[s] = { sum: 0, total: 0, wins: 0 };
      map[s].total++;
      map[s].sum += t.resultado_neto_usd;
      if (t.resultado_tipo === 'Profit') map[s].wins++;
    });
    return Object.entries(map).map(([sesion, v]) => ({
      sesion,
      avgResult: v.total > 0 ? v.sum / v.total : 0,
      winRate: v.total > 0 ? (v.wins / v.total) * 100 : 0,
      total: v.total,
    })).sort((a, b) => b.avgResult - a.avgResult);
  }, [trades]);

  const globalMetrics = useMemo(() => {
    if (!trades.length) return null;
    const profit = trades.filter((t) => t.resultado_tipo === 'Profit');
    const stop = trades.filter((t) => t.resultado_tipo === 'Stop');
    const avgWin = profit.length > 0 ? profit.reduce((s, t) => s + t.resultado_neto_usd, 0) / profit.length : 0;
    const avgLoss = stop.length > 0 ? Math.abs(stop.reduce((s, t) => s + t.resultado_neto_usd, 0) / stop.length) : 0;
    const profitFactor = avgLoss > 0 ? avgWin / avgLoss : 0;
    const expectancy = trades.reduce((s, t) => s + t.resultado_neto_usd, 0) / trades.length;

    // Max drawdown
    let peak = 0, cum = 0, maxDD = 0;
    [...trades].reverse().forEach((t) => {
      cum += t.resultado_neto_usd;
      if (cum > peak) peak = cum;
      const dd = peak - cum;
      if (dd > maxDD) maxDD = dd;
    });

    const avgEntryQ = trades.filter((t) => t.calidad_entrada).reduce((s, t) => s + t.calidad_entrada, 0) / trades.length;
    const avgExitQ = trades.filter((t) => t.calidad_salida).reduce((s, t) => s + t.calidad_salida, 0) / trades.length;
    const posBalance = trades.filter((t) => t.balance_emocional === 'Positivo').length;

    return { avgWin, avgLoss, profitFactor, expectancy, maxDD, avgEntryQ, avgExitQ, posBalancePct: (posBalance / trades.length) * 100 };
  }, [trades]);

  return (
    <div>
      <SectionTitle>Análisis de Rendimiento</SectionTitle>

      {/* Métricas clave */}
      {globalMetrics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <StatCard label="Expectativa por trade" value={`$${formatNumber(globalMetrics.expectancy)}`} valueClass={globalMetrics.expectancy >= 0 ? 'text-emerald-400' : 'text-red-400'} />
          <StatCard label="Profit factor" value={formatNumber(globalMetrics.profitFactor)} valueClass={globalMetrics.profitFactor >= 1 ? 'text-emerald-400' : 'text-red-400'} />
          <StatCard label="Max. drawdown" value={`$${formatNumber(globalMetrics.maxDD)}`} valueClass="text-red-400" />
          <StatCard label="Balance emocional +" value={`${formatNumber(globalMetrics.posBalancePct, 0)}%`} />
          <StatCard label="Prom. ganancia" value={`$${formatNumber(globalMetrics.avgWin)}`} valueClass="text-emerald-400" />
          <StatCard label="Prom. pérdida" value={`$${formatNumber(globalMetrics.avgLoss)}`} valueClass="text-red-400" />
          <StatCard label="Cal. entrada promedio" value={`${formatNumber(globalMetrics.avgEntryQ, 1)}/5`} />
          <StatCard label="Cal. salida promedio" value={`${formatNumber(globalMetrics.avgExitQ, 1)}/5`} />
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* Por setup */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-1">Resultado promedio por setup</p>
          <p className="text-xs text-gray-600 mb-3">¿Cuál es el setup más rentable?</p>
          {setupStats.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left pb-2 text-gray-500">Setup</th>
                    <th className="text-right pb-2 text-gray-500">Win%</th>
                    <th className="text-right pb-2 text-gray-500">Avg $</th>
                    <th className="text-right pb-2 text-gray-500">Trades</th>
                  </tr>
                </thead>
                <tbody>
                  {setupStats.map((s) => (
                    <tr key={s.setup} className="border-b border-gray-700/50">
                      <td className="py-1.5 text-gray-300 max-w-[120px] truncate">{s.setup}</td>
                      <td className="py-1.5 text-right font-mono text-gray-300">{formatNumber(s.winRate, 0)}%</td>
                      <td className={`py-1.5 text-right font-mono ${s.avgResult >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {s.avgResult >= 0 ? '+' : ''}${formatNumber(s.avgResult)}
                      </td>
                      <td className="py-1.5 text-right text-gray-500">{s.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="text-gray-600 text-sm text-center py-8">Sin datos</p>}
        </Card>

        {/* Por sentimiento PRE — el gráfico más importante */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-1">Resultado por sentimiento PRE</p>
          <p className="text-xs text-amber-500/80 mb-3">¿Operás mejor sereno, ansioso o sobreexcitado?</p>
          {sentimentStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={sentimentStats} layout="vertical">
                <XAxis type="number" tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                <YAxis type="category" dataKey="name" width={150} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip formatter={fmtUSD} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Bar dataKey="avgResult" radius={[0, 4, 4, 0]}>
                  {sentimentStats.map((d, i) => <Cell key={i} fill={d.avgResult >= 0 ? '#10b981' : '#ef4444'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">Sin datos suficientes</p>}
        </Card>

        {/* Balance emocional vs resultado financiero */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-1">Balance emocional vs resultado financiero</p>
          <p className="text-xs text-purple-400/80 mb-4">Cruce clave entre disciplina y resultados</p>
          <div className="space-y-3">
            {balanceCross.map((c) => (
              <div key={c.key} className="flex items-center justify-between p-3 rounded-lg" style={{ background: c.color + '20', border: `1px solid ${c.color}40` }}>
                <span className="text-sm" style={{ color: c.color }}>{c.label}</span>
                <span className="text-xl font-bold" style={{ color: c.color }}>{c.count}</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Por sesión */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-1">Resultado por sesión horaria</p>
          <p className="text-xs text-gray-600 mb-3">¿En qué sesión operás mejor?</p>
          {sessionStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={sessionStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="sesion" tick={{ fill: '#6b7280', fontSize: 10 }} />
                <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={fmtUSD} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Bar dataKey="avgResult" radius={[4, 4, 0, 0]}>
                  {sessionStats.map((d, i) => <Cell key={i} fill={d.avgResult >= 0 ? '#10b981' : '#ef4444'} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-12">Sin datos</p>}
        </Card>
      </div>
    </div>
  );
}
