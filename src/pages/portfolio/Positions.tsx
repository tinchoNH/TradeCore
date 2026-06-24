import { useState, useMemo } from 'react';
import { Plus, Edit2, ChevronUp, ChevronDown } from 'lucide-react';
import { usePositions } from '../../hooks/usePortfolio';
import { useApp } from '../../contexts/AppContext';
import { Badge, Button, Card, Modal, FormField, Input, Select, SectionTitle } from '../../components/shared/UI';
import { formatCurrency, formatPercent, formatNumber, signClass, payoutClass } from '../../lib/utils';
import type { Position, PositionType, PositionCategory, Currency } from '../../lib/types';

type SortKey = 'ticker' | 'importe' | 'pct' | 'pnl' | 'pnlPct';
type SortDir = 'asc' | 'desc';

const EMPTY: Partial<Position> = {
  ticker: '', nombre: '', tipo: 'CEDEAR', categoria: 'Core', cantidad: 0,
  precio_promedio: 0, precio_actual: 0, moneda: 'ARS', sector: '',
  dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '',
  fecha_ingreso: new Date().toISOString().split('T')[0],
};

export function Positions() {
  const { positions, loading, upsert, remove, updatePrice } = usePositions();
  const { tipoCambio } = useApp();
  const [filter, setFilter] = useState<'Todos' | 'Core' | 'Satellite'>('Todos');
  const [tipoFilter, setTipoFilter] = useState('Todos');
  const [sortKey, setSortKey] = useState<SortKey>('importe');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Partial<Position>>(EMPTY);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState('');

  const total = useMemo(() =>
    positions.reduce((s, p) => s + p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1), 0),
    [positions, tipoCambio]
  );

  const enriched = useMemo(() =>
    positions.map((p) => {
      const importe = p.cantidad * p.precio_actual * (p.moneda === 'USD' ? tipoCambio : 1);
      const cost = p.cantidad * p.precio_promedio * (p.moneda === 'USD' ? tipoCambio : 1);
      const pnl = importe - cost;
      const pnlPct = cost > 0 ? (pnl / cost) * 100 : 0;
      const pct = total > 0 ? (importe / total) * 100 : 0;
      return { ...p, importe, pnl, pnlPct, pct };
    }),
    [positions, tipoCambio, total]
  );

  const filtered = useMemo(() => {
    let list = enriched;
    if (filter !== 'Todos') list = list.filter((p) => p.categoria === filter);
    if (tipoFilter !== 'Todos') list = list.filter((p) => p.tipo === tipoFilter);
    return [...list].sort((a, b) => {
      const mul = sortDir === 'asc' ? 1 : -1;
      if (sortKey === 'ticker') return mul * a.ticker.localeCompare(b.ticker);
      return mul * (a[sortKey] - b[sortKey]);
    });
  }, [enriched, filter, tipoFilter, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir((d) => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ k }: { k: SortKey }) => sortKey === k
    ? (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)
    : null;

  const openNew = () => { setEditing(EMPTY); setShowModal(true); };
  const openEdit = (p: Position) => { setEditing(p); setShowModal(true); };

  const handleSave = async () => {
    await upsert(editing as Position);
    setShowModal(false);
  };

  const startPriceEdit = (p: { id: string; precio_actual: number }) => {
    setEditingPriceId(p.id);
    setTempPrice(String(p.precio_actual));
  };

  const savePriceEdit = async (id: string) => {
    const v = parseFloat(tempPrice);
    if (!isNaN(v) && v > 0) await updatePrice(id, v);
    setEditingPriceId(null);
  };

  const tipos = ['Todos', ...Array.from(new Set(positions.map((p) => p.tipo)))];

  return (
    <div>
      <SectionTitle action={<Button onClick={openNew} size="sm"><Plus size={14} />Nueva posición</Button>}>
        Posiciones
      </SectionTitle>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-4">
        {(['Todos', 'Core', 'Satellite'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              filter === f ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            {f}
          </button>
        ))}
        <select
          value={tipoFilter}
          onChange={(e) => setTipoFilter(e.target.value)}
          className="bg-gray-700 border border-gray-600 rounded-lg px-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-indigo-500"
        >
          {tipos.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>

      {/* Tabla */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 bg-gray-800/50">
                <th className="text-left px-4 py-3 text-gray-500 font-medium">
                  <button onClick={() => handleSort('ticker')} className="flex items-center gap-1">Ticker <SortIcon k="ticker" /></button>
                </th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Cat.</th>
                <th className="text-left px-4 py-3 text-gray-500 font-medium">Tipo</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">Cant.</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">P. Prom.</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">P. Actual</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">
                  <button onClick={() => handleSort('importe')} className="flex items-center gap-1 ml-auto">Importe <SortIcon k="importe" /></button>
                </th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">
                  <button onClick={() => handleSort('pct')} className="flex items-center gap-1 ml-auto">% Port. <SortIcon k="pct" /></button>
                </th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">
                  <button onClick={() => handleSort('pnl')} className="flex items-center gap-1 ml-auto">P&L <SortIcon k="pnl" /></button>
                </th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">Yield</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">Payout</th>
                <th className="text-right px-4 py-3 text-gray-500 font-medium">Años Div.</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id} className="border-b border-gray-700/50 hover:bg-gray-700/20 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-mono font-semibold text-white">{p.ticker}</div>
                    <div className="text-xs text-gray-500 truncate max-w-[120px]">{p.nombre}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={p.categoria === 'Core' ? 'green' : 'amber'}>{p.categoria}</Badge>
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{p.tipo}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-200">{formatNumber(p.cantidad, 0)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400 text-xs">{formatNumber(p.precio_promedio)}</td>
                  <td className="px-4 py-3 text-right">
                    {editingPriceId === p.id ? (
                      <input
                        autoFocus
                        value={tempPrice}
                        onChange={(e) => setTempPrice(e.target.value)}
                        onBlur={() => savePriceEdit(p.id)}
                        onKeyDown={(e) => { if (e.key === 'Enter') savePriceEdit(p.id); if (e.key === 'Escape') setEditingPriceId(null); }}
                        className="w-24 bg-gray-700 border border-indigo-500 rounded px-2 py-0.5 text-xs text-right font-mono focus:outline-none"
                      />
                    ) : (
                      <button
                        onClick={() => startPriceEdit(p)}
                        className="font-mono text-gray-200 hover:text-indigo-300 transition-colors text-xs"
                        title="Click para editar precio"
                      >
                        {formatNumber(p.precio_actual)}
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-200">{formatCurrency(p.importe)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400">{formatPercent(p.pct, 1)}</td>
                  <td className="px-4 py-3 text-right">
                    <div className={`font-mono font-medium ${signClass(p.pnl)}`}>{p.pnl >= 0 ? '+' : ''}{formatCurrency(p.pnl)}</div>
                    <div className={`text-xs font-mono ${signClass(p.pnlPct)}`}>{p.pnlPct >= 0 ? '+' : ''}{formatPercent(p.pnlPct)}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400 text-xs">
                    {p.dividendo_yield > 0 ? formatPercent(p.dividendo_yield) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-mono text-xs ${payoutClass(p.payout_ratio)}`}>
                      {p.payout_ratio > 0 ? `${p.payout_ratio}%` : '—'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400 text-xs">
                    {p.anos_dividendo_creciente > 0 ? `${p.anos_dividendo_creciente}a` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-gray-700 text-gray-500 hover:text-white transition-colors">
                        <Edit2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && !loading && (
                <tr><td colSpan={13} className="text-center py-12 text-gray-600">Sin posiciones</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal de edición */}
      {showModal && (
        <Modal title={editing.id ? `Editar ${editing.ticker}` : 'Nueva posición'} onClose={() => setShowModal(false)} className="max-w-2xl">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Ticker">
              <Input value={editing.ticker || ''} onChange={(e) => setEditing({ ...editing, ticker: e.target.value.toUpperCase() })} placeholder="AAPL" />
            </FormField>
            <FormField label="Nombre">
              <Input value={editing.nombre || ''} onChange={(e) => setEditing({ ...editing, nombre: e.target.value })} placeholder="Apple Inc." />
            </FormField>
            <FormField label="Tipo">
              <Select value={editing.tipo} onChange={(e) => setEditing({ ...editing, tipo: e.target.value as PositionType })}>
                {['CEDEAR', 'Accion_ARG', 'ETF', 'FCI', 'Bono', 'Cash'].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </FormField>
            <FormField label="Categoría">
              <Select value={editing.categoria} onChange={(e) => setEditing({ ...editing, categoria: e.target.value as PositionCategory })}>
                <option>Core</option>
                <option>Satellite</option>
              </Select>
            </FormField>
            <FormField label="Moneda">
              <Select value={editing.moneda} onChange={(e) => setEditing({ ...editing, moneda: e.target.value as Currency })}>
                <option>ARS</option>
                <option>USD</option>
              </Select>
            </FormField>
            <FormField label="Sector">
              <Input value={editing.sector || ''} onChange={(e) => setEditing({ ...editing, sector: e.target.value })} placeholder="Tech" />
            </FormField>
            <FormField label="Cantidad">
              <Input type="number" value={editing.cantidad || ''} onChange={(e) => setEditing({ ...editing, cantidad: parseFloat(e.target.value) })} />
            </FormField>
            <FormField label="Precio promedio">
              <Input type="number" value={editing.precio_promedio || ''} onChange={(e) => setEditing({ ...editing, precio_promedio: parseFloat(e.target.value) })} />
            </FormField>
            <FormField label="Precio actual">
              <Input type="number" value={editing.precio_actual || ''} onChange={(e) => setEditing({ ...editing, precio_actual: parseFloat(e.target.value) })} />
            </FormField>
            <FormField label="Dividend Yield (%)">
              <Input type="number" value={editing.dividendo_yield || ''} onChange={(e) => setEditing({ ...editing, dividendo_yield: parseFloat(e.target.value) })} />
            </FormField>
            <FormField label="Payout Ratio (%)">
              <Input type="number" value={editing.payout_ratio || ''} onChange={(e) => setEditing({ ...editing, payout_ratio: parseFloat(e.target.value) })} />
            </FormField>
            <FormField label="Años dividendo creciente">
              <Input type="number" value={editing.anos_dividendo_creciente || ''} onChange={(e) => setEditing({ ...editing, anos_dividendo_creciente: parseInt(e.target.value) })} />
            </FormField>
            <FormField label="Fecha ingreso" className="col-span-2">
              <Input type="date" value={editing.fecha_ingreso || ''} onChange={(e) => setEditing({ ...editing, fecha_ingreso: e.target.value })} />
            </FormField>
          </div>
          <div className="flex justify-between mt-6">
            {editing.id && (
              <Button variant="danger" onClick={async () => { await remove(editing.id!); setShowModal(false); }}>
                Eliminar
              </Button>
            )}
            <div className="flex gap-2 ml-auto">
              <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
              <Button onClick={handleSave}>Guardar</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
