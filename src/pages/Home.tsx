import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, CheckCircle, Circle, AlertTriangle, ExternalLink } from 'lucide-react';
import { usePositions } from '../hooks/usePortfolio';
import { useTrades } from '../hooks/useTrading';
import { useDailyGoals, useGoalRecords } from '../hooks/useGoals';
import { useApp } from '../contexts/AppContext';
import { useAuth } from '../contexts/AuthContext';
import { Card, StatCard, Badge } from '../components/shared/UI';
import { formatCurrency, formatNumber, signClass, formatDate } from '../lib/utils';

const today = new Date().toISOString().split('T')[0];
const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];

const EMOTION_EMOJI: Record<string, string> = {
  Sereno: '😌', Ansioso: '😰', Confiado: '😎', Dudando: '🤔',
  Sobreexcitado: '🤩', Cansado: '😴', Enfocado: '🎯', Frustrado: '😤',
};

export function Home() {
  const { user } = useAuth();
  const { positions } = usePositions();
  const { trades } = useTrades({ from: monthStart, to: today });
  const { goals } = useDailyGoals();
  const { records, toggle } = useGoalRecords(today);
  const { tipoCambio } = useApp();
  const navigate = useNavigate();

  // Portfolio
  const portfolioTotal = useMemo(() =>
    positions.reduce((s, p) => s + p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1), 0),
    [positions, tipoCambio]
  );

  // Top 3 posiciones
  const topPositions = useMemo(() => {
    const total = portfolioTotal || 1;
    return positions
      .map((p) => ({
        ...p,
        importe: p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1),
      }))
      .sort((a, b) => b.importe - a.importe)
      .slice(0, 3)
      .map((p) => ({ ...p, pct: (p.importe / total) * 100 }));
  }, [positions, portfolioTotal, tipoCambio]);

  // Trading del mes
  const monthPnL = useMemo(() =>
    trades.filter((t) => t.fecha >= monthStart).reduce((s, t) => s + t.resultado_neto_usd, 0),
    [trades]
  );

  // Último trade
  const lastTrade = trades[0] || null;

  // Metas de hoy
  const dayOfWeek = new Date().getDay() || 7;
  const todayGoals = goals.filter((g) => g.activa && (g.dias_semana.length === 0 || g.dias_semana.includes(dayOfWeek)));
  const completedGoals = todayGoals.filter((g) => records.find((r) => r.goal_id === g.id)?.completada);

  // Alertas de portafolio
  const alerts = useMemo(() => {
    const list: string[] = [];
    positions.forEach((p) => {
      if (p.payout_ratio > 100) list.push(`${p.ticker}: payout ratio insostenible (${p.payout_ratio}%)`);
    });
    return list.slice(0, 3);
  }, [positions]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 18 ? 'Buenas tardes' : 'Buenas noches';

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">
          {greeting}{user?.email ? `, ${user.email.split('@')[0]}` : ''} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-1">{formatDate(today)}</p>
      </div>

      {/* Stats principales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard
          label="Portafolio total"
          value={formatCurrency(portfolioTotal)}
          sub={`${positions.length} posiciones`}
          icon={<TrendingUp size={20} />}
        />
        <StatCard
          label="P&L trading del mes"
          value={`$${formatNumber(monthPnL)}`}
          sub={`${trades.filter(t => t.fecha >= monthStart).length} trades`}
          valueClass={signClass(monthPnL)}
        />
        <StatCard
          label="Metas de hoy"
          value={`${completedGoals.length} / ${todayGoals.length}`}
          sub={todayGoals.length > 0 ? `${Math.round((completedGoals.length / todayGoals.length) * 100)}% completado` : 'Sin metas configuradas'}
          valueClass={completedGoals.length === todayGoals.length && todayGoals.length > 0 ? 'text-emerald-400' : 'text-white'}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        {/* Top posiciones */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-400">Top posiciones</p>
            <button onClick={() => navigate('/portfolio/positions')} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Ver todas <ExternalLink size={11} />
            </button>
          </div>
          <div className="space-y-3">
            {topPositions.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="font-mono font-bold text-white w-14 flex-shrink-0">{p.ticker}</span>
                <div className="flex-1 bg-gray-700 rounded-full h-1.5">
                  <div className="h-1.5 rounded-full bg-indigo-500" style={{ width: `${Math.min(p.pct, 100)}%` }} />
                </div>
                <span className="text-xs text-gray-400 w-20 text-right font-mono">{formatCurrency(p.importe, 'ARS').replace('$ ', '$')}</span>
              </div>
            ))}
            {topPositions.length === 0 && <p className="text-gray-600 text-sm text-center py-4">Sin posiciones</p>}
          </div>
        </Card>

        {/* Último trade */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-400">Último trade registrado</p>
            <button onClick={() => navigate('/trading/history')} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Ver historial <ExternalLink size={11} />
            </button>
          </div>
          {lastTrade ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-white">{lastTrade.instrumento}</span>
                <Badge variant={lastTrade.resultado_tipo === 'Profit' ? 'green' : lastTrade.resultado_tipo === 'Stop' ? 'red' : 'gray'}>
                  {lastTrade.resultado_tipo}
                </Badge>
                <span className={`font-mono font-bold ml-auto ${signClass(lastTrade.resultado_neto_usd)}`}>
                  {lastTrade.resultado_neto_usd >= 0 ? '+' : ''}${formatNumber(lastTrade.resultado_neto_usd)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{formatDate(lastTrade.fecha)}</span>
                <span>·</span>
                <span title={lastTrade.sentimiento_pre}>{EMOTION_EMOJI[lastTrade.sentimiento_pre] || ''} {lastTrade.sentimiento_pre}</span>
                <span>·</span>
                <span className={`${lastTrade.balance_emocional === 'Positivo' ? 'text-emerald-400' : lastTrade.balance_emocional === 'Negativo' ? 'text-red-400' : 'text-gray-400'}`}>
                  💜 {lastTrade.balance_emocional}
                </span>
              </div>
              {lastTrade.revenge_trade && (
                <div className="flex items-center gap-1 text-xs text-red-400">
                  <AlertTriangle size={11} />Revenge trade detectado
                </div>
              )}
            </div>
          ) : (
            <p className="text-gray-600 text-sm text-center py-4">Sin trades registrados</p>
          )}
        </Card>

        {/* Checklist metas */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-medium text-gray-400">Checklist de hoy</p>
            <button onClick={() => navigate('/goals')} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
              Ver todas <ExternalLink size={11} />
            </button>
          </div>
          <div className="space-y-2">
            {todayGoals.map((goal) => {
              const done = records.find((r) => r.goal_id === goal.id)?.completada ?? false;
              return (
                <button
                  key={goal.id}
                  onClick={() => toggle(goal.id, !done)}
                  className="w-full flex items-center gap-3 py-1.5 text-left group"
                >
                  {done
                    ? <CheckCircle size={16} className="text-emerald-400 flex-shrink-0" />
                    : <Circle size={16} className="text-gray-600 group-hover:text-gray-400 flex-shrink-0 transition-colors" />}
                  <span className={`text-sm ${done ? 'text-gray-500 line-through' : 'text-gray-300 group-hover:text-white transition-colors'}`}>
                    {goal.nombre}
                  </span>
                </button>
              );
            })}
            {todayGoals.length === 0 && <p className="text-gray-600 text-sm text-center py-4">Configurá tus metas diarias</p>}
          </div>
        </Card>

        {/* Alertas */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-3">Alertas activas</p>
          {alerts.length > 0 ? (
            <div className="space-y-2">
              {alerts.map((a, i) => (
                <div key={i} className="flex items-start gap-2 px-3 py-2 rounded-lg bg-amber-900/20 border border-amber-800/40 text-amber-300 text-xs">
                  <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" />
                  {a}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4">
              <p className="text-emerald-400 text-sm">✓ Sin alertas activas</p>
              <p className="text-gray-600 text-xs mt-1">Tu portafolio está en orden</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
