// Utilidades generales de la app

// Formatea números financieros con separador de miles y 2 decimales
export function formatCurrency(value: number, currency: 'ARS' | 'USD' = 'ARS'): string {
  const formatted = new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
  return currency === 'USD' ? `USD ${formatted}` : `$ ${formatted}`;
}

// Formatea números sin símbolo de moneda
export function formatNumber(value: number, decimals = 2): string {
  return new Intl.NumberFormat('es-AR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}

// Formatea porcentaje
export function formatPercent(value: number, decimals = 2): string {
  return `${formatNumber(value, decimals)}%`;
}

// Formatea fecha DD/MM/YYYY
export function formatDate(dateStr: string): string {
  if (!dateStr) return '—';
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

// Retorna hoy en formato YYYY-MM-DD
export function today(): string {
  return new Date().toISOString().split('T')[0];
}

// Clase CSS para valores positivos/negativos
export function signClass(value: number): string {
  if (value > 0) return 'text-emerald-400';
  if (value < 0) return 'text-red-400';
  return 'text-gray-400';
}

// Signo + o - para mostrar en P&L
export function withSign(value: number): string {
  if (value > 0) return `+${formatNumber(value)}`;
  return formatNumber(value);
}

// Calcula P&L de una posición
export function calcPnL(position: { cantidad: number; precio_promedio: number; precio_actual: number }): number {
  return (position.precio_actual - position.precio_promedio) * position.cantidad;
}

export function calcPnLPercent(position: { precio_promedio: number; precio_actual: number }): number {
  if (position.precio_promedio === 0) return 0;
  return ((position.precio_actual - position.precio_promedio) / position.precio_promedio) * 100;
}

// Trunca texto con ellipsis
export function truncate(str: string, len = 40): string {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '…' : str;
}

// Días desde una fecha
export function daysSince(dateStr: string): number {
  const then = new Date(dateStr).getTime();
  const now = Date.now();
  return Math.floor((now - then) / (1000 * 60 * 60 * 24));
}

// Clases para payout ratio
export function payoutClass(payout: number): string {
  if (!payout || payout === 0) return 'text-gray-400';
  if (payout < 60) return 'text-emerald-400';
  if (payout <= 100) return 'text-amber-400';
  return 'text-red-400';
}

// Genera un id temporal (para optimistic UI)
export function tempId(): string {
  return `temp_${Math.random().toString(36).slice(2)}`;
}
