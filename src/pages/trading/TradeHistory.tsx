import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, Star, Plus } from 'lucide-react';
import { useTrades } from '../../hooks/useTrading';
import { Badge, Button, Card, SectionTitle } from '../../components/shared/UI';
import { formatDate, formatNumber } from '../../lib/utils';
import type { Trade } from '../../lib/types';

const EMOTION_EMOJI: Record<string, string> = {
  Sereno: '😌', Ansioso: '😰', Confiado: '😎', Dudando: '🤔',
  Sobreexcitado: '🤩', Cansado: '😴', Enfocado: '🎯', Frustrado: '😤',
  Aliviado: '😮‍💨', Arrepentido: '😔', Satisfecho: '😊', Neutral: '😐', Enojado: '😡',
};

const resultBadge = (r: string) => r === 'Profit' ? 'green' : r === 'Stop' ? 'red' : 'gray';
const balanceBadge = (b: string) => b === 'Positivo' ? 'green' : b === 'Negativo' ? 'red' : 'gray';

function Stars({ value }: { value: number }) {
  return (
    <span className="flex">
      {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={11} className={i <= value ? 'text-amber-400 fill-amber-400' : 'text-gray-700'} />)}
    </span>
  );
}

function TradeRow({ trade }: { trade: Trade }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr
        className={`border-b border-gray-700/50 hover:bg-gray-700/20 cursor-pointer transition-colors ${expanded ? 'bg-gray-700/20' : ''}`}
        onClick={() => setExpanded((e) => !e)}
      >
        <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(trade.fecha)} {trade.hora_entrada?.slice(0, 5)}</td>
        <td className="px-4 py-3 font-mono font-semibold text-white">{trade.instrumento}</td>
        <td className="px-4 py-3">
          <span className={`text-xs font-bold ${trade.direccion === 'Long' ? 'text-emerald-400' : 'text-red-400'}`}>
            {trade.direccion === 'Long' ? '↑' : '↓'} {trade.direccion}
          </span>
        </td>
        <td className="px-4 py-3">
          <Badge variant={resultBadge(trade.resultado_tipo) as 'green' | 'red' | 'gray'}>{trade.resultado_tipo}</Badge>
        </td>
        <td className={`px-4 py-3 text-right font-mono font-medium ${trade.resultado_neto_usd >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {trade.resultado_neto_usd >= 0 ? '+' : ''}${formatNumber(trade.resultado_neto_usd)}
        </td>
        <td className="px-4 py-3 text-gray-400 text-xs max-w-[100px] truncate">{trade.setup || '—'}</td>
        <td className="px-4 py-3 text-center">
          <span title={trade.sentimiento_pre}>{EMOTION_EMOJI[trade.sentimiento_pre] || '—'}</span>
        </td>
        <td className="px-4 py-3">
          <Badge variant={balanceBadge(trade.balance_emocional) as 'green' | 'red' | 'gray'}>{trade.balance_emocional}</Badge>
        </td>
        <td className="px-4 py-3 text-center">
          {trade.siguio_el_plan
            ? <span className="text-emerald-400 text-sm">✓</span>
            : <span className="text-red-400 text-sm">✗</span>}
        </td>
        <td className="px-4 py-3 text-center">
          {trade.revenge_trade && <span className="text-red-400" title="Revenge trade">⚠</span>}
        </td>
        <td className="px-4 py-3"><Stars value={trade.calidad_entrada} /></td>
        <td className="px-4 py-3"><Stars value={trade.calidad_salida} /></td>
        <td className="px-4 py-3 text-gray-500">
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </td>
      </tr>
      {expanded && (
        <tr className="border-b border-gray-700/50 bg-gray-800/40">
          <td colSpan={13} className="px-6 py-4">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Datos del trade */}
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Datos de operación</p>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between"><span className="text-gray-500">Cuenta:</span> <span className="text-gray-300">{trade.tipo_cuenta} — {trade.nombre_cuenta || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Entrada / Salida:</span> <span className="font-mono text-gray-300">{trade.precio_entrada} / {trade.precio_salida}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">SL / TP:</span> <span className="font-mono text-gray-300">{trade.stop_loss || '—'} / {trade.take_profit || '—'}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Puntos:</span> <span className={`font-mono ${trade.resultado_puntos >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{trade.resultado_puntos >= 0 ? '+' : ''}{trade.resultado_puntos}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Razón de salida:</span> <span className="text-gray-300">{trade.razon_salida}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">Timeframe / Sesión:</span> <span className="text-gray-300">{trade.timeframe} / {trade.sesion}</span></div>
                  {trade.razon_entrada && <div><span className="text-gray-500">Razón:</span> <p className="text-gray-300 mt-1">{trade.razon_entrada}</p></div>}
                </div>
              </div>

              {/* Sentimientos */}
              <div>
                <p className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-3">Registro emocional</p>
                <div className="space-y-3 text-sm">
                  {[
                    { label: 'Antes', emoji: EMOTION_EMOJI[trade.sentimiento_pre], emo: trade.sentimiento_pre, int: trade.sentimiento_pre_intensidad, notes: trade.sentimiento_pre_notas },
                    { label: 'Durante', emoji: EMOTION_EMOJI[trade.sentimiento_durante], emo: trade.sentimiento_durante, int: trade.sentimiento_durante_intensidad, notes: trade.sentimiento_durante_notas },
                    { label: 'Después', emoji: EMOTION_EMOJI[trade.sentimiento_post], emo: trade.sentimiento_post, int: trade.sentimiento_post_intensidad, notes: trade.sentimiento_post_notas },
                  ].map(({ label, emoji, emo, int, notes }) => (
                    <div key={label}>
                      <span className="text-gray-500">{label}: </span>
                      <span className="text-purple-300">{emoji} {emo}</span>
                      <span className="text-gray-600 ml-2">({'●'.repeat(int)}{'○'.repeat(5 - int)})</span>
                      {notes && <p className="text-gray-500 text-xs mt-0.5 italic">{notes}</p>}
                    </div>
                  ))}
                </div>
                {trade.aprendizaje && (
                  <div className="mt-3">
                    <p className="text-xs text-gray-500">Aprendizaje:</p>
                    <p className="text-sm text-gray-300">{trade.aprendizaje}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Imágenes */}
            {trade.imagenes && trade.imagenes.length > 0 && (
              <div className="mt-4 flex gap-3">
                {trade.imagenes.map((url, i) => (
                  <a key={i} href={url} target="_blank" rel="noopener noreferrer">
                    <img src={url} alt={`Captura ${i + 1}`} className="w-32 h-24 object-cover rounded-lg border border-gray-700 hover:border-indigo-500 transition-colors" />
                  </a>
                ))}
              </div>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

export function TradeHistory() {
  const { trades, loading } = useTrades();
  const navigate = useNavigate();
  const [filters, setFilters] = useState({ instrumento: '', resultado_tipo: '', balance_emocional: '', revenge: '' });

  const filtered = trades.filter((t) => {
    if (filters.instrumento && t.instrumento !== filters.instrumento) return false;
    if (filters.resultado_tipo && t.resultado_tipo !== filters.resultado_tipo) return false;
    if (filters.balance_emocional && t.balance_emocional !== filters.balance_emocional) return false;
    if (filters.revenge === 'si' && !t.revenge_trade) return false;
    if (filters.revenge === 'no' && t.revenge_trade) return false;
    return true;
  });

  const instruments = Array.from(new Set(trades.map((t) => t.instrumento)));

  return (
    <div>
      <SectionTitle action={<Button onClick={() => navigate('/trading/new')} size="sm"><Plus size={14} />Nuevo trade</Button>}>
        Historial de Trades
      </SectionTitle>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-4">
        <select className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
          value={filters.instrumento} onChange={(e) => setFilters({ ...filters, instrumento: e.target.value })}>
          <option value="">Todos los instrumentos</option>
          {instruments.map((i) => <option key={i}>{i}</option>)}
        </select>
        <select className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
          value={filters.resultado_tipo} onChange={(e) => setFilters({ ...filters, resultado_tipo: e.target.value })}>
          <option value="">Todos los resultados</option>
          <option>Profit</option>
          <option>Stop</option>
          <option>Breakeven</option>
        </select>
        <select className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
          value={filters.balance_emocional} onChange={(e) => setFilters({ ...filters, balance_emocional: e.target.value })}>
          <option value="">Balance emocional</option>
          <option>Positivo</option>
          <option>Neutro</option>
          <option>Negativo</option>
        </select>
        <select className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
          value={filters.revenge} onChange={(e) => setFilters({ ...filters, revenge: e.target.value })}>
          <option value="">Revenge: todos</option>
          <option value="si">Con revenge</option>
          <option value="no">Sin revenge</option>
        </select>
        <span className="text-sm text-gray-500 self-center">{filtered.length} trades</span>
      </div>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 bg-gray-800/50">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Fecha</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Inst.</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Dir.</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Res.</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">P&L Neto</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Setup</th>
                <th className="text-center px-4 py-3 text-gray-500 font-medium">😶 Pre</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Balance 💜</th>
                <th className="text-center px-4 py-3 text-gray-500 font-medium">Plan</th>
                <th className="text-center px-4 py-3 text-gray-500 font-medium">Rev.</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Cal. E.</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Cal. S.</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((t) => <TradeRow key={t.id} trade={t} />)}
              {filtered.length === 0 && !loading && (
                <tr><td colSpan={13} className="text-center py-12 text-gray-600">Sin trades{Object.values(filters).some(Boolean) ? ' con esos filtros' : ''}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
