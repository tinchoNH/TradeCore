import { useState, useMemo } from 'react';
import { useTradingSessions } from '../../hooks/useTrading';
import { useTradingRules } from '../../hooks/useTrading';
import { useTrades } from '../../hooks/useTrading';
import { Button, Card, FormField, Textarea, SectionTitle, Badge } from '../../components/shared/UI';
import { formatDate, formatNumber, signClass } from '../../lib/utils';
import type { AccountType } from '../../lib/types';

const today = new Date().toISOString().split('T')[0];

export function DailySession() {
  const { sessions, upsert } = useTradingSessions();
  const { rules } = useTradingRules();
  const { trades } = useTrades({ from: today, to: today });
  const [showForm, setShowForm] = useState(false);

  const todayTrades = useMemo(() => trades.filter((t) => t.fecha === today), [trades]);

  const autoCalc = useMemo(() => {
    const ganadores = todayTrades.filter((t) => t.resultado_tipo === 'Profit').length;
    const perdedores = todayTrades.filter((t) => t.resultado_tipo === 'Stop').length;
    const bruto = todayTrades.reduce((s, t) => s + t.resultado_usd, 0);
    const comisiones = todayTrades.reduce((s, t) => s + t.comision, 0);
    const neto = todayTrades.reduce((s, t) => s + t.resultado_neto_usd, 0);
    const peor = todayTrades.length > 0 ? Math.min(...todayTrades.map((t) => t.resultado_neto_usd)) : 0;
    const mejor = todayTrades.length > 0 ? Math.max(...todayTrades.map((t) => t.resultado_neto_usd)) : 0;
    return { ganadores, perdedores, bruto, comisiones, neto, peor, mejor };
  }, [todayTrades]);

  const [form, setForm] = useState({
    fecha: today,
    tipo_cuenta: 'Demo' as AccountType,
    nombre_cuenta: '',
    limite_trades_dia: 1,
    respeto_limite: todayTrades.length <= 1,
    reglas_rotas: [] as string[],
    estado_mental_general: 'Bueno' as 'Bueno' | 'Regular' | 'Malo',
    notas_del_dia: '',
    plan_manana: '',
  });

  const toggleRegla = (r: string) => {
    setForm((prev) => ({
      ...prev,
      reglas_rotas: prev.reglas_rotas.includes(r)
        ? prev.reglas_rotas.filter((x) => x !== r)
        : [...prev.reglas_rotas, r],
    }));
  };

  const handleSave = async () => {
    await upsert({
      ...form,
      total_trades: todayTrades.length,
      trades_ganadores: autoCalc.ganadores,
      trades_perdedores: autoCalc.perdedores,
      resultado_bruto_usd: autoCalc.bruto,
      comisiones_totales: autoCalc.comisiones,
      resultado_neto_usd: autoCalc.neto,
      drawdown_maximo_usd: Math.abs(autoCalc.peor),
      mejor_trade_usd: autoCalc.mejor,
      peor_trade_usd: autoCalc.peor,
    });
    setShowForm(false);
  };

  const todaySession = sessions.find((s) => s.fecha === today);

  return (
    <div>
      <SectionTitle>Resumen de Sesión Diaria</SectionTitle>

      {/* Resumen automático del día */}
      {todayTrades.length > 0 && (
        <Card className="mb-4">
          <p className="text-sm font-medium text-gray-400 mb-3">Trades de hoy ({formatDate(today)})</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            <div className="text-center">
              <p className="text-xs text-gray-500">Trades</p>
              <p className="font-bold text-white text-xl">{todayTrades.length}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Ganadores</p>
              <p className="font-bold text-emerald-400 text-xl">{autoCalc.ganadores}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Perdedores</p>
              <p className="font-bold text-red-400 text-xl">{autoCalc.perdedores}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">P&L Neto</p>
              <p className={`font-bold text-xl font-mono ${signClass(autoCalc.neto)}`}>
                ${formatNumber(autoCalc.neto)}
              </p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Mejor trade</p>
              <p className="font-bold text-emerald-400 text-xl font-mono">${formatNumber(autoCalc.mejor)}</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-gray-500">Peor trade</p>
              <p className="font-bold text-red-400 text-xl font-mono">${formatNumber(autoCalc.peor)}</p>
            </div>
          </div>
        </Card>
      )}

      {todaySession ? (
        <Card>
          <div className="flex justify-between items-start mb-4">
            <p className="font-medium text-white">Sesión guardada — {formatDate(today)}</p>
            <Button variant="secondary" size="sm" onClick={() => setShowForm(true)}>Editar</Button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-gray-500 mb-2">Estado mental</p>
              <Badge variant={todaySession.estado_mental_general === 'Bueno' ? 'green' : todaySession.estado_mental_general === 'Malo' ? 'red' : 'amber'}>
                {todaySession.estado_mental_general}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Respetó límite</p>
              <span className={todaySession.respeto_limite ? 'text-emerald-400' : 'text-red-400'}>
                {todaySession.respeto_limite ? '✓ Sí' : '✗ No'}
              </span>
            </div>
            {todaySession.reglas_rotas?.length > 0 && (
              <div className="col-span-2">
                <p className="text-xs text-gray-500 mb-1">Reglas rotas</p>
                <div className="flex flex-wrap gap-1">
                  {todaySession.reglas_rotas.map((r) => <Badge key={r} variant="red">{r}</Badge>)}
                </div>
              </div>
            )}
            {todaySession.notas_del_dia && (
              <div className="col-span-2">
                <p className="text-xs text-gray-500 mb-1">Notas</p>
                <p className="text-sm text-gray-300">{todaySession.notas_del_dia}</p>
              </div>
            )}
            {todaySession.plan_manana && (
              <div className="col-span-2">
                <p className="text-xs text-gray-500 mb-1">Plan para mañana</p>
                <p className="text-sm text-gray-300">{todaySession.plan_manana}</p>
              </div>
            )}
          </div>
        </Card>
      ) : (
        <Card className="text-center py-10">
          <p className="text-gray-400 mb-4">Todavía no cerraste la sesión de hoy.</p>
          <Button onClick={() => setShowForm(true)}>Cerrar sesión del día</Button>
        </Card>
      )}

      {showForm && (
        <Card className="mt-4">
          <h3 className="font-semibold text-white mb-4">Reflexión del día</h3>
          <div className="space-y-4">
            <FormField label="Límite de trades por día">
              <div className="flex items-center gap-3">
                <input type="number" min="1" max="10" value={form.limite_trades_dia}
                  onChange={(e) => setForm({ ...form, limite_trades_dia: parseInt(e.target.value) || 1 })}
                  className="w-20 bg-gray-700 border border-gray-600 rounded-lg px-3 py-2 text-center text-white focus:outline-none focus:border-indigo-500"
                />
                <span className="text-sm text-gray-400">
                  Hoy hiciste {todayTrades.length} — {todayTrades.length <= form.limite_trades_dia ? '✓ respetaste el límite' : '✗ excediste el límite'}
                </span>
              </div>
            </FormField>

            <FormField label="¿Respetaste el límite de trades?">
              <div className="flex gap-2">
                <button type="button" onClick={() => setForm({ ...form, respeto_limite: true })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${form.respeto_limite ? 'bg-emerald-700 border-emerald-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-400'}`}>
                  ✓ Sí
                </button>
                <button type="button" onClick={() => setForm({ ...form, respeto_limite: false })}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${!form.respeto_limite ? 'bg-red-700 border-red-600 text-white' : 'bg-gray-700 border-gray-600 text-gray-400'}`}>
                  ✗ No
                </button>
              </div>
            </FormField>

            <FormField label="Reglas rotas hoy (si aplica)">
              <div className="flex flex-wrap gap-2">
                {rules.filter((r) => r.activa).map((r) => (
                  <button key={r.id} type="button" onClick={() => toggleRegla(r.titulo)}
                    className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${
                      form.reglas_rotas.includes(r.titulo)
                        ? 'bg-red-900/40 border-red-600 text-red-300'
                        : 'bg-gray-700 border-gray-600 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    {r.titulo}
                  </button>
                ))}
              </div>
            </FormField>

            <FormField label="Estado mental general del día">
              <div className="flex gap-2">
                {(['Bueno', 'Regular', 'Malo'] as const).map((e) => (
                  <button key={e} type="button" onClick={() => setForm({ ...form, estado_mental_general: e })}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.estado_mental_general === e
                        ? e === 'Bueno' ? 'bg-emerald-700 border-emerald-600 text-white'
                          : e === 'Malo' ? 'bg-red-700 border-red-600 text-white'
                          : 'bg-amber-700 border-amber-600 text-white'
                        : 'bg-gray-700 border-gray-600 text-gray-400'
                    }`}
                  >{e}</button>
                ))}
              </div>
            </FormField>

            <FormField label="Reflexión del día">
              <Textarea rows={3} value={form.notas_del_dia} onChange={(e) => setForm({ ...form, notas_del_dia: e.target.value })} placeholder="¿Cómo fue la sesión? ¿Qué pasó emocionalmente? ¿Hubo algo que te afectó?" />
            </FormField>

            <FormField label="Plan para mañana">
              <Textarea rows={2} value={form.plan_manana} onChange={(e) => setForm({ ...form, plan_manana: e.target.value })} placeholder="¿Qué vas a hacer diferente mañana?" />
            </FormField>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setShowForm(false)}>Cancelar</Button>
            <Button onClick={handleSave}>Guardar sesión</Button>
          </div>
        </Card>
      )}

      {/* Historial de sesiones */}
      {sessions.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-medium text-gray-400 mb-3">Sesiones anteriores</h3>
          <div className="space-y-2">
            {sessions.slice(0, 10).map((s) => (
              <Card key={s.id} className="flex items-center gap-4 py-3">
                <span className="text-gray-400 text-sm w-24 flex-shrink-0">{formatDate(s.fecha)}</span>
                <span className={`font-mono font-medium ${signClass(s.resultado_neto_usd)}`}>
                  {s.resultado_neto_usd >= 0 ? '+' : ''}${formatNumber(s.resultado_neto_usd)}
                </span>
                <span className="text-gray-500 text-sm">{s.total_trades} trades</span>
                <Badge variant={s.estado_mental_general === 'Bueno' ? 'green' : s.estado_mental_general === 'Malo' ? 'red' : 'amber'}>
                  {s.estado_mental_general}
                </Badge>
                {s.reglas_rotas?.length > 0 && <Badge variant="red">{s.reglas_rotas.length} regla(s) rota(s)</Badge>}
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
