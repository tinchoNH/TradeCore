import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useMovements } from '../../hooks/usePortfolio';
import { Button, Card, Modal, FormField, Input, Select, SectionTitle, Badge } from '../../components/shared/UI';
import { formatCurrency, formatDate, formatNumber } from '../../lib/utils';
import type { MovementType, Currency } from '../../lib/types';

const TYPES: MovementType[] = ['Compra', 'Venta', 'Dividendo', 'Split', 'Transferencia'];

const typeColor: Record<MovementType, 'green' | 'red' | 'blue' | 'gray' | 'amber'> = {
  Compra: 'green',
  Venta: 'red',
  Dividendo: 'blue',
  Split: 'gray',
  Transferencia: 'amber',
};

const EMPTY = {
  fecha: new Date().toISOString().split('T')[0],
  ticker: '',
  tipo: 'Compra' as MovementType,
  cantidad: 0,
  precio: 0,
  total: 0,
  comision: 0,
  moneda: 'ARS' as Currency,
  notas: '',
};

export function Movements() {
  const { movements, loading, add, remove } = useMovements();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY);

  const set = (k: string, v: unknown) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      // Auto-calcular total
      if (k === 'cantidad' || k === 'precio') {
        next.total = (k === 'cantidad' ? (v as number) : next.cantidad) * (k === 'precio' ? (v as number) : next.precio);
      }
      return next;
    });
  };

  const handleSave = async () => {
    await add(form);
    setShowModal(false);
    setForm(EMPTY);
  };

  return (
    <div>
      <SectionTitle action={<Button onClick={() => setShowModal(true)} size="sm"><Plus size={14} />Registrar movimiento</Button>}>
        Movimientos
      </SectionTitle>

      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 bg-gray-800/50">
                {['Fecha', 'Ticker', 'Tipo', 'Cantidad', 'Precio', 'Total', 'Comisión', 'Moneda', 'Notas', ''].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-b border-gray-700/50 hover:bg-gray-700/20">
                  <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(m.fecha)}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-white">{m.ticker}</td>
                  <td className="px-4 py-3">
                    <Badge variant={typeColor[m.tipo]}>{m.tipo}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-gray-200">{formatNumber(m.cantidad, 2)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-400">{formatNumber(m.precio)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-200 font-medium">{formatCurrency(m.total, m.moneda)}</td>
                  <td className="px-4 py-3 text-right font-mono text-gray-500">{m.comision > 0 ? formatNumber(m.comision) : '—'}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{m.moneda}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs max-w-[140px] truncate">{m.notas || '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => remove(m.id)} className="p-1.5 rounded hover:bg-gray-700 text-gray-600 hover:text-red-400 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
              {movements.length === 0 && !loading && (
                <tr><td colSpan={10} className="text-center py-12 text-gray-600">Sin movimientos registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <Modal title="Registrar movimiento" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Fecha">
                <Input type="date" value={form.fecha} onChange={(e) => set('fecha', e.target.value)} />
              </FormField>
              <FormField label="Ticker">
                <Input value={form.ticker} onChange={(e) => set('ticker', e.target.value.toUpperCase())} placeholder="AAPL" />
              </FormField>
              <FormField label="Tipo">
                <Select value={form.tipo} onChange={(e) => set('tipo', e.target.value)}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </Select>
              </FormField>
              <FormField label="Moneda">
                <Select value={form.moneda} onChange={(e) => set('moneda', e.target.value)}>
                  <option>ARS</option>
                  <option>USD</option>
                </Select>
              </FormField>
              <FormField label="Cantidad">
                <Input type="number" value={form.cantidad || ''} onChange={(e) => set('cantidad', parseFloat(e.target.value) || 0)} />
              </FormField>
              <FormField label="Precio unitario">
                <Input type="number" value={form.precio || ''} onChange={(e) => set('precio', parseFloat(e.target.value) || 0)} />
              </FormField>
              <FormField label="Total">
                <Input type="number" value={form.total || ''} onChange={(e) => set('total', parseFloat(e.target.value) || 0)} />
              </FormField>
              <FormField label="Comisión">
                <Input type="number" value={form.comision || ''} onChange={(e) => set('comision', parseFloat(e.target.value) || 0)} />
              </FormField>
            </div>
            <FormField label="Notas">
              <Input value={form.notas} onChange={(e) => set('notas', e.target.value)} placeholder="Observaciones opcionales" />
            </FormField>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button onClick={handleSave}>Guardar movimiento</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
