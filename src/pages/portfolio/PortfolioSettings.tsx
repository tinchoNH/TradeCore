import { useState } from 'react';
import { Download, Camera, RefreshCw, AlertTriangle } from 'lucide-react';
import * as XLSX from 'xlsx';
import { usePositions, usePriceSnapshots } from '../../hooks/usePortfolio';
import { useApp } from '../../contexts/AppContext';
import { Button, Card, Input, SectionTitle } from '../../components/shared/UI';
import { toast } from '../../components/shared/Toast';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

export function PortfolioSettings() {
  const { positions, refetch } = usePositions();
  const { addSnapshot } = usePriceSnapshots();
  const { tipoCambio, setTipoCambio } = useApp();
  const { user } = useAuth();
  const [tc, setTc] = useState(String(tipoCambio));
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetConfirm2, setResetConfirm2] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSaveTc = () => {
    const v = parseFloat(tc);
    if (isNaN(v) || v <= 0) { toast.error('Ingresá un tipo de cambio válido'); return; }
    setTipoCambio(v);
    toast.success(`Tipo de cambio actualizado: $${v}`);
  };

  const handleSnapshot = async () => {
    const total = positions.reduce((s, p) => {
      const val = p.cantidad * p.precio_actual;
      return s + (p.moneda === 'USD' ? val * tipoCambio : val);
    }, 0);
    await addSnapshot(total, tipoCambio);
  };

  const handleExport = () => {
    const data = positions.map((p) => ({
      Ticker: p.ticker,
      Nombre: p.nombre,
      Tipo: p.tipo,
      Categoría: p.categoria,
      Cantidad: p.cantidad,
      'P. Promedio': p.precio_promedio,
      'P. Actual': p.precio_actual,
      Moneda: p.moneda,
      Sector: p.sector,
      'Div Yield (%)': p.dividendo_yield,
      'Payout (%)': p.payout_ratio,
      'Años Div.': p.anos_dividendo_creciente,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Portafolio');
    XLSX.writeFile(wb, `tradecore_portfolio_${new Date().toISOString().split('T')[0]}.xlsx`);
    toast.success('Exportado a Excel');
  };

  const handleReset = async () => {
    if (!user || !resetConfirm2) return;
    setLoading(true);
    await supabase.from('positions').delete().eq('user_id', user.id);
    await supabase.from('movements').delete().eq('user_id', user.id);
    await supabase.from('thesis_notes').delete().eq('user_id', user.id);
    await supabase.from('dividend_records').delete().eq('user_id', user.id);
    await supabase.from('price_snapshots').delete().eq('user_id', user.id);
    await refetch();
    setResetConfirm(false);
    setResetConfirm2(false);
    setLoading(false);
    toast.success('Portafolio reseteado');
  };

  return (
    <div>
      <SectionTitle>Configuración del Portafolio</SectionTitle>

      <div className="space-y-4 max-w-lg">
        {/* Tipo de cambio */}
        <Card>
          <p className="text-sm font-medium text-white mb-3">Tipo de cambio ARS/USD</p>
          <div className="flex gap-3">
            <Input type="number" value={tc} onChange={(e) => setTc(e.target.value)} placeholder="1200" />
            <Button onClick={handleSaveTc}><RefreshCw size={14} />Actualizar</Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">Valor actual: ${tipoCambio}</p>
        </Card>

        {/* Snapshot */}
        <Card>
          <p className="text-sm font-medium text-white mb-1">Registrar snapshot del día</p>
          <p className="text-xs text-gray-500 mb-3">
            Guarda el valor total del portafolio de hoy para el gráfico de evolución histórica.
          </p>
          <Button variant="secondary" onClick={handleSnapshot}>
            <Camera size={14} />Registrar snapshot de hoy
          </Button>
        </Card>

        {/* Exportar */}
        <Card>
          <p className="text-sm font-medium text-white mb-1">Exportar a Excel</p>
          <p className="text-xs text-gray-500 mb-3">Descargá todas tus posiciones en formato .xlsx</p>
          <Button variant="secondary" onClick={handleExport}>
            <Download size={14} />Exportar portafolio
          </Button>
        </Card>

        {/* Reset */}
        <Card className="border-red-900/50">
          <p className="text-sm font-medium text-red-400 mb-1 flex items-center gap-2">
            <AlertTriangle size={14} />
            Resetear portafolio
          </p>
          <p className="text-xs text-gray-500 mb-3">
            Elimina todas las posiciones, movimientos, dividendos y notas de tesis. Esta acción no se puede deshacer.
          </p>
          {!resetConfirm ? (
            <Button variant="danger" onClick={() => setResetConfirm(true)}>Resetear portafolio</Button>
          ) : !resetConfirm2 ? (
            <div className="space-y-2">
              <p className="text-sm text-red-300">¿Estás seguro? Se perderán todos los datos del portafolio.</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => setResetConfirm(false)}>Cancelar</Button>
                <Button variant="danger" onClick={() => setResetConfirm2(true)}>Sí, estoy seguro</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-red-300 font-medium">Última confirmación: ¿confirmas el reset total?</p>
              <div className="flex gap-2">
                <Button variant="secondary" onClick={() => { setResetConfirm(false); setResetConfirm2(false); }}>Cancelar</Button>
                <Button variant="danger" loading={loading} onClick={handleReset}>Confirmar reset</Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
