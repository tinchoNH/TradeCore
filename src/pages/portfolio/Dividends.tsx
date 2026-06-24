import { useState } from 'react';
import { Plus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useDividends, usePositions } from '../../hooks/usePortfolio';
import { useApp } from '../../contexts/AppContext';
import { Button, Card, Modal, FormField, Input, Select, SectionTitle, StatCard } from '../../components/shared/UI';
import { formatCurrency, formatDate, formatNumber } from '../../lib/utils';
import type { Currency } from '../../lib/types';

const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

export function Dividends() {
  const { records, loading, add } = useDividends();
  const { positions } = usePositions();
  const { tipoCambio } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    ticker: '',
    fecha: new Date().toISOString().split('T')[0],
    monto_por_accion: 0,
    cantidad_acciones: 0,
    total_cobrado: 0,
    moneda: 'USD' as Currency,
    tipo_cambio: tipoCambio,
    total_en_ars: 0,
  });

  // Proyección anual por posición
  const projections = positions
    .filter((p) => p.dividendo_yield > 0 && p.tipo !== 'FCI' && p.tipo !== 'Cash')
    .map((p) => {
      const valUSD = p.moneda === 'ARS'
        ? (p.cantidad * p.precio_actual) / tipoCambio
        : p.cantidad * p.precio_actual;
      const annualUSD = valUSD * (p.dividendo_yield / 100);
      return { ticker: p.ticker, nombre: p.nombre, annualUSD, quarterly: annualUSD / 4 };
    })
    .sort((a, b) => b.annualUSD - a.annualUSD);

  const totalAnnualUSD = projections.reduce((s, p) => s + p.annualUSD, 0);

  // Historial por mes
  const byMonth = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const hist = records
      .filter((r) => parseInt(r.fecha.split('-')[1]) === month)
      .reduce((s, r) => s + r.total_en_ars, 0);
    return { mes: MONTHS[i], historico: hist };
  });

  const set = (k: string, v: unknown) => {
    setForm((prev) => {
      const next = { ...prev, [k]: v };
      if (k === 'monto_por_accion' || k === 'cantidad_acciones') {
        next.total_cobrado = (k === 'monto_por_accion' ? (v as number) : next.monto_por_accion) *
          (k === 'cantidad_acciones' ? (v as number) : next.cantidad_acciones);
        next.total_en_ars = next.total_cobrado * next.tipo_cambio;
      }
      if (k === 'tipo_cambio') next.total_en_ars = next.total_cobrado * (v as number);
      return next;
    });
  };

  const handleSave = async () => {
    await add(form);
    setShowModal(false);
  };

  const totalHistorico = records.reduce((s, r) => s + r.total_cobrado, 0);

  return (
    <div>
      <SectionTitle action={<Button onClick={() => setShowModal(true)} size="sm"><Plus size={14} />Registrar cobro</Button>}>
        Dividendos
      </SectionTitle>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
        <StatCard label="Dividendo anual proyectado" value={`USD ${formatNumber(totalAnnualUSD)}`} sub="Basado en yields actuales" />
        <StatCard label="Dividendo mensual promedio" value={`USD ${formatNumber(totalAnnualUSD / 12)}`} />
        <StatCard label="Total histórico cobrado" value={`USD ${formatNumber(totalHistorico)}`} />
      </div>

      <div className="grid md:grid-cols-2 gap-4 mb-6">
        {/* Proyección por posición */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-4">Proyección anual por posición</p>
          <div className="space-y-2">
            {projections.map((p) => (
              <div key={p.ticker} className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-white text-sm">{p.ticker}</span>
                  <span className="text-xs text-gray-500 ml-2">{p.nombre}</span>
                </div>
                <div className="text-right">
                  <div className="font-mono text-emerald-400 text-sm">USD {formatNumber(p.annualUSD)}/año</div>
                  <div className="text-xs text-gray-500">USD {formatNumber(p.quarterly)}/trim.</div>
                </div>
              </div>
            ))}
            {projections.length === 0 && <p className="text-gray-600 text-sm text-center py-8">Sin posiciones con dividendo</p>}
          </div>
        </Card>

        {/* Historial por mes */}
        <Card>
          <p className="text-sm font-medium text-gray-400 mb-4">Dividendos cobrados por mes (ARS)</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={byMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="mes" tick={{ fill: '#6b7280', fontSize: 11 }} />
              <YAxis tick={{ fill: '#6b7280', fontSize: 10 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v) => formatCurrency(Number(v ?? 0))} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: 8 }} />
              <Bar dataKey="historico" fill="#10b981" radius={[4, 4, 0, 0]} name="Cobrado" />
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>

      {/* Historial */}
      <Card className="p-0 overflow-hidden">
        <div className="px-4 py-3 border-b border-gray-700">
          <p className="text-sm font-medium text-gray-300">Historial de cobros</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700 bg-gray-800/50">
                {['Fecha', 'Ticker', 'Monto/acción', 'Cantidad', 'Total cobrado', 'Moneda', 'TC', 'Total ARS'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-gray-500 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-gray-700/50 hover:bg-gray-700/20">
                  <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(r.fecha)}</td>
                  <td className="px-4 py-3 font-mono font-semibold text-white">{r.ticker}</td>
                  <td className="px-4 py-3 font-mono text-gray-200">{formatNumber(r.monto_por_accion, 4)}</td>
                  <td className="px-4 py-3 font-mono text-gray-200">{formatNumber(r.cantidad_acciones, 0)}</td>
                  <td className="px-4 py-3 font-mono text-emerald-400 font-medium">{formatNumber(r.total_cobrado, 2)}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{r.moneda}</td>
                  <td className="px-4 py-3 font-mono text-gray-500 text-xs">{r.tipo_cambio}</td>
                  <td className="px-4 py-3 font-mono text-gray-200">{formatCurrency(r.total_en_ars)}</td>
                </tr>
              ))}
              {records.length === 0 && !loading && (
                <tr><td colSpan={8} className="text-center py-12 text-gray-600">Sin cobros registrados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {showModal && (
        <Modal title="Registrar cobro de dividendo" onClose={() => setShowModal(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Ticker">
                <Input value={form.ticker} onChange={(e) => setForm({ ...form, ticker: e.target.value.toUpperCase() })} />
              </FormField>
              <FormField label="Fecha">
                <Input type="date" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
              </FormField>
              <FormField label="Monto por acción">
                <Input type="number" value={form.monto_por_accion || ''} onChange={(e) => set('monto_por_accion', parseFloat(e.target.value) || 0)} />
              </FormField>
              <FormField label="Cantidad de acciones">
                <Input type="number" value={form.cantidad_acciones || ''} onChange={(e) => set('cantidad_acciones', parseFloat(e.target.value) || 0)} />
              </FormField>
              <FormField label="Moneda">
                <Select value={form.moneda} onChange={(e) => setForm({ ...form, moneda: e.target.value as Currency })}>
                  <option>USD</option>
                  <option>ARS</option>
                </Select>
              </FormField>
              <FormField label="Tipo de cambio">
                <Input type="number" value={form.tipo_cambio} onChange={(e) => set('tipo_cambio', parseFloat(e.target.value) || 0)} />
              </FormField>
              <FormField label="Total cobrado">
                <Input type="number" value={form.total_cobrado || ''} readOnly className="opacity-70" />
              </FormField>
              <FormField label="Total en ARS">
                <Input type="number" value={form.total_en_ars || ''} readOnly className="opacity-70" />
              </FormField>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button onClick={handleSave}>Guardar</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
