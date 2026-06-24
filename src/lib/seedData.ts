// Datos iniciales de ejemplo para el wizard de onboarding

import type { Position, ThesisNote, TradingRule, DailyGoal } from './types';

type SeedPosition = Omit<Position, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
type SeedThesis = Omit<ThesisNote, 'id' | 'user_id' | 'created_at'>;
type SeedRule = Omit<TradingRule, 'id' | 'user_id' | 'created_at'>;
type SeedGoal = Omit<DailyGoal, 'id' | 'user_id' | 'created_at'>;

export const SEED_POSITIONS: SeedPosition[] = [
  // CEDEARs Core
  { ticker: 'AAPL', nombre: 'Apple Inc.', tipo: 'CEDEAR', categoria: 'Core', cantidad: 4, precio_promedio: 10387, precio_actual: 10387, moneda: 'ARS', sector: 'Tech', dividendo_anual: 0.96, dividendo_yield: 0.36, payout_ratio: 13, anos_dividendo_creciente: 14, notas: '', fecha_ingreso: '2023-01-15' },
  { ticker: 'MSFT', nombre: 'Microsoft', tipo: 'CEDEAR', categoria: 'Core', cantidad: 2, precio_promedio: 16060, precio_actual: 16060, moneda: 'ARS', sector: 'Tech', dividendo_anual: 3.00, dividendo_yield: 0.90, payout_ratio: 21, anos_dividendo_creciente: 21, notas: '', fecha_ingreso: '2023-02-10' },
  { ticker: 'KO', nombre: 'Coca-Cola', tipo: 'CEDEAR', categoria: 'Core', cantidad: 2, precio_promedio: 8710, precio_actual: 8710, moneda: 'ARS', sector: 'Consumo defensivo', dividendo_anual: 1.84, dividendo_yield: 2.57, payout_ratio: 75, anos_dividendo_creciente: 62, notas: '', fecha_ingreso: '2023-03-05' },
  { ticker: 'MCD', nombre: "McDonald's", tipo: 'CEDEAR', categoria: 'Core', cantidad: 3, precio_promedio: 10856, precio_actual: 10856, moneda: 'ARS', sector: 'Consumo defensivo', dividendo_anual: 6.68, dividendo_yield: 2.70, payout_ratio: 60, anos_dividendo_creciente: 18, notas: '', fecha_ingreso: '2023-01-20' },
  { ticker: 'JNJ', nombre: 'Johnson & Johnson', tipo: 'CEDEAR', categoria: 'Core', cantidad: 1, precio_promedio: 14100, precio_actual: 14100, moneda: 'ARS', sector: 'Salud', dividendo_anual: 4.76, dividendo_yield: 2.25, payout_ratio: 59, anos_dividendo_creciente: 30, notas: '', fecha_ingreso: '2023-04-12' },
  { ticker: 'WMT', nombre: 'Walmart', tipo: 'CEDEAR', categoria: 'Core', cantidad: 2, precio_promedio: 5280, precio_actual: 5280, moneda: 'ARS', sector: 'Consumo defensivo', dividendo_anual: 0.83, dividendo_yield: 0.90, payout_ratio: 36, anos_dividendo_creciente: 50, notas: '', fecha_ingreso: '2023-05-01' },
  { ticker: 'SPY', nombre: 'S&P 500 ETF', tipo: 'ETF', categoria: 'Core', cantidad: 3, precio_promedio: 11700, precio_actual: 11700, moneda: 'ARS', sector: 'ETF', dividendo_anual: 6.80, dividendo_yield: 1.30, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-01-05' },
  { ticker: 'QQQ', nombre: 'Nasdaq 100 ETF', tipo: 'ETF', categoria: 'Core', cantidad: 1, precio_promedio: 23030, precio_actual: 23030, moneda: 'ARS', sector: 'ETF', dividendo_anual: 0.89, dividendo_yield: 0.39, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-01-05' },
  // FCI y Cash Core
  { ticker: 'COCOAUSD', nombre: 'Cocos Ahorro Dolares', tipo: 'FCI', categoria: 'Core', cantidad: 1, precio_promedio: 148275, precio_actual: 148275, moneda: 'ARS', sector: 'FCI', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2024-01-01' },
  { ticker: 'USD_ESPECIE', nombre: 'Dolar Especie', tipo: 'Cash', categoria: 'Core', cantidad: 71, precio_promedio: 1, precio_actual: 1, moneda: 'USD', sector: 'Cash', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2024-01-01' },
  // CEDEARs Satellite
  { ticker: 'GOOGL', nombre: 'Alphabet', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 6, precio_promedio: 3094, precio_actual: 3094, moneda: 'ARS', sector: 'Tech', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-06-15' },
  { ticker: 'NVDA', nombre: 'Nvidia', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 2, precio_promedio: 5680, precio_actual: 5680, moneda: 'ARS', sector: 'Tech', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-07-20' },
  { ticker: 'META', nombre: 'Meta Platforms', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 1, precio_promedio: 20226, precio_actual: 20226, moneda: 'ARS', sector: 'Tech', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-08-01' },
  { ticker: 'AMZN', nombre: 'Amazon', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 4, precio_promedio: 1515, precio_actual: 1515, moneda: 'ARS', sector: 'Tech', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-09-10' },
  { ticker: 'DISN', nombre: 'Disney', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 2, precio_promedio: 7322, precio_actual: 7322, moneda: 'ARS', sector: 'Entretenimiento', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-10-05' },
  { ticker: 'IWM', nombre: 'Russell 2000 ETF', tipo: 'ETF', categoria: 'Satellite', cantidad: 1, precio_promedio: 39380, precio_actual: 39380, moneda: 'ARS', sector: 'ETF', dividendo_anual: 2.21, dividendo_yield: 1.10, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-11-01' },
  { ticker: 'PFE', nombre: 'Pfizer', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 2, precio_promedio: 9655, precio_actual: 9655, moneda: 'ARS', sector: 'Salud', dividendo_anual: 1.68, dividendo_yield: 6.55, payout_ratio: 131, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2023-12-15' },
  { ticker: 'PEP', nombre: 'PepsiCo', tipo: 'CEDEAR', categoria: 'Satellite', cantidad: 1, precio_promedio: 12325, precio_actual: 12325, moneda: 'ARS', sector: 'Consumo defensivo', dividendo_anual: 5.06, dividendo_yield: 4.20, payout_ratio: 80, anos_dividendo_creciente: 54, notas: '', fecha_ingreso: '2024-01-20' },
  // Acciones ARG Satellite
  { ticker: 'GGAL', nombre: 'Galicia', tipo: 'Accion_ARG', categoria: 'Satellite', cantidad: 2, precio_promedio: 5600, precio_actual: 5600, moneda: 'ARS', sector: 'Financiero ARG', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2024-02-01' },
  { ticker: 'PAMP', nombre: 'Pampa Energia', tipo: 'Accion_ARG', categoria: 'Satellite', cantidad: 3, precio_promedio: 2960, precio_actual: 2960, moneda: 'ARS', sector: 'Energia ARG', dividendo_anual: 0, dividendo_yield: 0, payout_ratio: 0, anos_dividendo_creciente: 0, notas: '', fecha_ingreso: '2024-02-15' },
];

export const SEED_THESIS: SeedThesis[] = [
  {
    ticker: 'PFE',
    titulo: 'Pfizer — Alta yield pero payout insostenible',
    razon_entrada: 'Yield del 6.5% atractivo para generación de ingresos pasivos.',
    condicion_salida: 'Si recortan el dividendo o si el payout no mejora en 2 trimestres consecutivos.',
    conviction: 'Baja',
    horizonte: 'Corto',
    contenido: 'Yield 6.5% atractivo pero payout ratio >130%. Pendiente definir si aguantar o rotar.',
    ultima_revision: new Date().toISOString().split('T')[0],
    estado: 'Revisar',
  },
  {
    ticker: 'PEP',
    titulo: 'PepsiCo — Aristócrata en pérdida',
    razon_entrada: '54 años consecutivos de dividendo creciente. Empresa defensiva con moat probado.',
    condicion_salida: 'Si rompe soporte histórico o si recortan dividendo.',
    conviction: 'Media',
    horizonte: 'Largo',
    contenido: 'En perdida -3%. 54 anos consecutivos de dividendo. Decidir si es Core o Satellite.',
    ultima_revision: new Date().toISOString().split('T')[0],
    estado: 'Revisar',
  },
  {
    ticker: 'DISN',
    titulo: 'Disney — Sin catalizador claro',
    razon_entrada: 'Apuesta turnaround con streaming Disney+.',
    condicion_salida: 'Si no hay mejora en márgenes de streaming en próximos resultados.',
    conviction: 'Baja',
    horizonte: 'Mediano',
    contenido: 'Sin catalizador claro. Necesita tesis renovada o salida.',
    ultima_revision: new Date().toISOString().split('T')[0],
    estado: 'Revisar',
  },
  {
    ticker: 'IWM',
    titulo: 'IWM — Russell 2000, sensible a tasas',
    razon_entrada: 'Diversificación hacia small caps para aprovechar ciclo de baja de tasas.',
    condicion_salida: 'Si Fed no baja tasas o si recesión se confirma.',
    conviction: 'Baja',
    horizonte: 'Mediano',
    contenido: 'Sensible a tasas Fed. Revisar contexto macro antes de sumar.',
    ultima_revision: new Date().toISOString().split('T')[0],
    estado: 'Revisar',
  },
  {
    ticker: 'NVDA',
    titulo: 'Nvidia — Growth puro sin dividendo',
    razon_entrada: 'Liderazgo en chips IA con ventaja competitiva clara.',
    condicion_salida: 'Si pierde liderazgo en market share de chips IA.',
    conviction: 'Alta',
    horizonte: 'Largo',
    contenido: 'Growth puro sin dividendo. Evaluar solapamiento con QQQ/SPY. Posición pequeña, considerar agregar.',
    ultima_revision: new Date().toISOString().split('T')[0],
    estado: 'Revisar',
  },
];

export const SEED_TRADING_RULES: SeedRule[] = [
  { titulo: 'Máximo 1 entrada por día', descripcion: 'Limitar operaciones a 1 trade por sesión para evitar sobreoperar.', activa: true, veces_rota: 0 },
  { titulo: 'No operar con sentimiento negativo', descripcion: 'No entrar si el sentimiento PRE es Ansioso, Sobreexcitado o Frustrado.', activa: true, veces_rota: 0 },
  { titulo: 'Stop perdido = sesión terminada', descripcion: 'Si perdí el stop, la sesión termina. Sin revenge trade bajo ninguna circunstancia.', activa: true, veces_rota: 0 },
  { titulo: 'Stop loss definido antes de entrar', descripcion: 'No abrir posición sin tener el stop loss claro antes de apretar el botón.', activa: true, veces_rota: 0 },
  { titulo: 'No promediar pérdidas', descripcion: 'Si el trade está en contra, no agregar posición. Salir según el plan.', activa: true, veces_rota: 0 },
  { titulo: 'No aumentar tamaño fuera del plan', descripcion: 'El tamaño de posición se decide antes de entrar, nunca durante el trade.', activa: true, veces_rota: 0 },
  { titulo: 'Pausa tras balance emocional negativo', descripcion: 'Si el balance emocional del último trade fue NEGATIVO, tomar 10 minutos antes de la próxima entrada.', activa: true, veces_rota: 0 },
];

export const SEED_DAILY_GOALS: SeedGoal[] = [
  { nombre: 'Lectura', descripcion: 'Lectura de libro o artículo de calidad', categoria: 'Desarrollo personal', duracion_minutos: 60, frecuencia: 'Diaria', dias_semana: [1, 2, 3, 4, 5, 6, 7], activa: true, orden: 1, icono: 'BookOpen', color: '#6366f1' },
  { nombre: 'Ejercicio', descripcion: 'Actividad física — gym, correr, stretching', categoria: 'Salud', duracion_minutos: 60, frecuencia: 'Diaria', dias_semana: [1, 2, 3, 4, 5, 6, 7], activa: true, orden: 2, icono: 'Dumbbell', color: '#10b981' },
  { nombre: 'Vista de mercado', descripcion: 'Análisis de contexto macro y técnico antes de operar', categoria: 'Operativa', duracion_minutos: 30, frecuencia: 'Dias habiles', dias_semana: [1, 2, 3, 4, 5], activa: true, orden: 3, icono: 'TrendingUp', color: '#f59e0b' },
  { nombre: 'Operación del día', descripcion: 'Ejecutar la operación planificada según el setup', categoria: 'Operativa', duracion_minutos: 0, frecuencia: 'Dias habiles', dias_semana: [1, 2, 3, 4, 5], activa: true, orden: 4, icono: 'Target', color: '#ef4444' },
  { nombre: 'Aprender inversiones', descripcion: 'Estudiar un tema de inversión, análisis técnico o fundamental', categoria: 'Aprendizaje', duracion_minutos: 30, frecuencia: 'Diaria', dias_semana: [1, 2, 3, 4, 5, 6, 7], activa: true, orden: 5, icono: 'GraduationCap', color: '#8b5cf6' },
  { nombre: 'Revisión de portafolio', descripcion: 'Revisar precios actuales y alertas del portafolio', categoria: 'Operativa', duracion_minutos: 15, frecuencia: 'Dias habiles', dias_semana: [1, 2, 3, 4, 5], activa: true, orden: 6, icono: 'PieChart', color: '#06b6d4' },
  { nombre: 'Meditación / Mindfulness', descripcion: 'Práctica de atención plena para equilibrio emocional', categoria: 'Salud', duracion_minutos: 15, frecuencia: 'Diaria', dias_semana: [1, 2, 3, 4, 5, 6, 7], activa: true, orden: 7, icono: 'Brain', color: '#ec4899' },
];
