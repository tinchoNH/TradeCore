import { useMemo } from 'react';
import { AlertTriangle, TrendingUp, TrendingDown, DollarSign, BarChart2 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts';
import { usePositions } from '../../hooks/usePortfolio';
import { usePriceSnapshots } from '../../hooks/usePortfolio';
import { useApp } from '../../contexts/AppContext';
import { StatCard, Card, SkeletonCard, SectionTitle } from '../../components/shared/UI';
import { formatCurrency, formatPercent, formatNumber, signClass } from '../../lib/utils';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899', '#84cc16'];

export function PortfolioDashboard() {
  const { positions, loading } = usePositions();
  const { snapshots } = usePriceSnapshots();
  const { tipoCambio } = useApp();

  const stats = useMemo(() => {
    if (!positions.length) return null;

    const totalARS = positions.reduce((sum, p) => {
      const val = p.cantidad * p.precio_actual;
      return sum + (p.moneda === 'USD' ? val * tipoCambio : val);
    }, 0);

    const costARS = positions.reduce((sum, p) => {
      const val = p.cantidad * p.precio_promedio;
      return sum + (p.moneda === 'USD' ? val * tipoCambio : val);
    }, 0);

    const pnlARS = totalARS - costARS;
    const pnlPct = costARS > 0 ? (pnlARS / costARS) * 100 : 0;

    // Dividendos anuales proyectados en USD
    const divUSD = positions.reduce((sum, p) => {
      if (!p.dividendo_yield || p.tipo === 'FCI' || p.tipo === 'Cash') return sum;
      const val = p.cantidad * p.precio_actual;
      const valUSD = p.moneda === 'ARS' ? val / tipoCambio : val;
      return sum + (valUSD * p.dividendo_yield / 100);
    }, 0);

    // Core vs Satellite
    const core = positions.filter((p) => p.categoria === 'Core');
    const coreARS = core.reduce((s, p) => s + p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1), 0);
    const corePct = totalARS > 0 ? (coreARS / totalARS) * 100 : 0;

    return { totalARS, pnlARS, pnlPct, divUSD, corePct };
  }, [positions, tipoCambio]);

  // Distribución por tipo
  const byType = useMemo(() => {
    const map: Record<string, number> = {};
    positions.forEach((p) => {
      const val = p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1);
      map[p.tipo] = (map[p.tipo] || 0) + val;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [positions, tipoCambio]);

  // Distribución por sector
  const bySector = useMemo(() => {
    const map: Record<string, number> = {};
    positions.forEach((p) => {
      if (!p.sector) return;
      const val = p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1);
      map[p.sector] = (map[p.sector] || 0) + val;
    });
    return Object.entries(map).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [positions, tipoCambio]);

  // Top posiciones por importe
  const topPositions = useMemo(() => {
    const total = positions.reduce((s, p) => s + p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1), 0);
    return positions
      .map((p) => {
        const val = p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1);
        return { ...p, valARS: val, pct: total > 0 ? (val / total) * 100 : 0 };
      })
      .sort((a, b) => b.valARS - a.valARS)
      .slice(0, 10);
  }, [positions, tipoCambio]);

  // Alertas
  const alerts = useMemo(() => {
    const list: { type: 'warn' | 'error'; msg: string }[] = [];
    const total = positions.reduce((s, p) => s + p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1), 0);
    const sectorMap: Record<string, number> = {};

    positions.forEach((p) => {
      const val = p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1);
      const pct = total > 0 ? (val / total) * 100 : 0;
      if (pct > 15) list.push({ type: 'warn', msg: `${p.ticker}: posición concentrada (${formatPercent(pct)})` });
      if (p.payout_ratio > 100) list.push({ type: 'error', msg: `${p.ticker}: payout ratio ${p.payout_ratio}% — dividendo posiblemente insostenible` });
      if (p.sector) sectorMap[p.sector] = (sectorMap[p.sector] || 0) + pct;
    });

    Object.entries(sectorMap).forEach(([sector, pct]) => {
      if (pct > 50) list.push({ type: 'warn', msg: `Concentración sectorial: ${sector} ocupa ${formatPercent(pct)} del portafolio` });
    });

    return list;
  }, [positions, tipoCambio]);

  if (loading) return (
    <div>
      <SectionTitle>Dashboard del Portafolio</SectionTitle>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );

  return (
    <div>
      <SectionTitle>Dashboard del Portafolio</SectionTitle>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Valor total del portafolio"
          value={stats ? formatCurrency(stats.totalARS) : '—'}
          icon={<DollarSign size={20} />}
        />
        <StatCard
          label="P&L total acumulado"
          value={stats ? formatCurrency(stats.pnlARS) : '—'}
          sub={stats ? `${stats.pnlPct >= 0 ? '+' : ''}${formatPercent(stats.pnlPct)}` : undefined}
          valueClass={stats ? signClass(stats.pnlARS) : ''}
          icon={stats && stats.pnlARS >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
        />
        <StatCard
          label="Dividendos anuales proyectados"
          value={stats ? `USD ${formatNumber(stats.divUSD)}` : '—'}
          sub="Proyección basada en yields actuales"
          icon={<BarChart2 size={20} />}
        />
        <StatCard
          label="Core vs Satellite"
          value={stats ? `${formatPercent(stats.corePct, 0)} Core` : '—'}
          sub={stats ? `${formatPercent(100 - stats.corePct, 0)} Satellite` : undefined}
        />
      </div>

      {/* Alertas */}
      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map((a, i) => (
            <div key={i} className={`flex items-start gap-2 px-4 py-2.5 rounded-lg text-sm ${
              a.type === 'error'
                ? 'bg-red-900/30 border border-red-800 text-red-300'
                : 'bg-amber-900/30 border border-amber-800 text-amber-300'
            }`}>
              <AlertTriangle size={15} className="mt-0.5 flex-shrink-0" />
              {a.msg}
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* Por tipo */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-4">Por tipo de instrumento</p>
          {byType.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={byType} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={3}>
                  {byType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0))} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">Sin datos</p>}
          <div className="flex flex-wrap gap-2 mt-2">
            {byType.map((d, i) => (
              <span key={d.name} className="flex items-center gap-1 text-xs text-gray-400">
                <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                {d.name}
              </span>
            ))}
          </div>
        </Card>

        {/* Por sector */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-4">Por sector</p>
          {bySector.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={bySector} layout="vertical" margin={{ left: 16 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={120} tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0))} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
                <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-gray-600 text-sm text-center py-16">Sin datos</p>}
        </Card>
      </div>

      {/* Top posiciones */}
      <Card className="mb-4">
        <p className="text-sm font-medium text-gray-400 mb-4">Posiciones por % del portafolio</p>
        {topPositions.length > 0 ? (
          <div className="space-y-2">
            {topPositions.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="text-xs font-mono text-gray-300 w-14 flex-shrink-0">{p.ticker}</span>
                <div className="flex-1 bg-gray-700 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-indigo-500 transition-all"
                    style={{ width: `${Math.min(p.pct, 100)}%` }}
                  />
                </div>
                <span className="text-xs text-gray-400 w-12 text-right">{formatPercent(p.pct, 1)}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-gray-600 text-sm text-center py-8">Sin posiciones</p>}
      </Card>

      {/* Evolución del portafolio */}
      {snapshots.length > 1 && (
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-4">Evolución del valor total (ARS)</p>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={snapshots}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="fecha" tick={{ fill: '#6b7280', fontSize: 10 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0))} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
              <Line type="monotone" dataKey="valor_total_ars" stroke="#6366f1" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}
    </div>
  );
}
