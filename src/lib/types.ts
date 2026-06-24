// Tipos de la base de datos de Supabase

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      positions: {
        Row: Position;
        Insert: Omit<Position, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Position, 'id' | 'created_at'>>;
      };
      movements: {
        Row: Movement;
        Insert: Omit<Movement, 'id' | 'created_at'>;
        Update: Partial<Omit<Movement, 'id' | 'created_at'>>;
      };
      thesis_notes: {
        Row: ThesisNote;
        Insert: Omit<ThesisNote, 'id' | 'created_at'>;
        Update: Partial<Omit<ThesisNote, 'id' | 'created_at'>>;
      };
      dividend_records: {
        Row: DividendRecord;
        Insert: Omit<DividendRecord, 'id' | 'created_at'>;
        Update: Partial<Omit<DividendRecord, 'id' | 'created_at'>>;
      };
      price_snapshots: {
        Row: PriceSnapshot;
        Insert: Omit<PriceSnapshot, 'id' | 'created_at'>;
        Update: Partial<Omit<PriceSnapshot, 'id' | 'created_at'>>;
      };
      trades: {
        Row: Trade;
        Insert: Omit<Trade, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Trade, 'id' | 'created_at'>>;
      };
      trading_sessions: {
        Row: TradingSession;
        Insert: Omit<TradingSession, 'id' | 'created_at'>;
        Update: Partial<Omit<TradingSession, 'id' | 'created_at'>>;
      };
      trading_rules: {
        Row: TradingRule;
        Insert: Omit<TradingRule, 'id' | 'created_at'>;
        Update: Partial<Omit<TradingRule, 'id' | 'created_at'>>;
      };
      daily_goals: {
        Row: DailyGoal;
        Insert: Omit<DailyGoal, 'id' | 'created_at'>;
        Update: Partial<Omit<DailyGoal, 'id' | 'created_at'>>;
      };
      daily_goal_records: {
        Row: DailyGoalRecord;
        Insert: Omit<DailyGoalRecord, 'id' | 'created_at'>;
        Update: Partial<Omit<DailyGoalRecord, 'id' | 'created_at'>>;
      };
    };
  };
}

// ─── Portfolio ───────────────────────────────────────────────────────────────

export type PositionType = 'CEDEAR' | 'Accion_ARG' | 'ETF' | 'FCI' | 'Bono' | 'Cash';
export type PositionCategory = 'Core' | 'Satellite';
export type Currency = 'ARS' | 'USD';

export interface Position {
  id: string;
  user_id: string;
  ticker: string;
  nombre: string;
  tipo: PositionType;
  categoria: PositionCategory;
  cantidad: number;
  precio_promedio: number;
  precio_actual: number;
  moneda: Currency;
  sector: string;
  dividendo_anual: number;
  dividendo_yield: number;
  payout_ratio: number;
  anos_dividendo_creciente: number;
  notas: string;
  fecha_ingreso: string;
  created_at: string;
  updated_at: string;
}

export type MovementType = 'Compra' | 'Venta' | 'Dividendo' | 'Split' | 'Transferencia';

export interface Movement {
  id: string;
  user_id: string;
  fecha: string;
  ticker: string;
  tipo: MovementType;
  cantidad: number;
  precio: number;
  total: number;
  comision: number;
  moneda: Currency;
  notas: string;
  created_at: string;
}

export type ConvictionLevel = 'Alta' | 'Media' | 'Baja';
export type TimeHorizon = 'Corto' | 'Mediano' | 'Largo';
export type ThesisStatus = 'Vigente' | 'Revisar' | 'Cerrada';

export interface ThesisNote {
  id: string;
  user_id: string;
  ticker: string;
  titulo: string;
  razon_entrada: string;
  condicion_salida: string;
  conviction: ConvictionLevel;
  horizonte: TimeHorizon;
  contenido: string;
  ultima_revision: string;
  estado: ThesisStatus;
  created_at: string;
}

export interface DividendRecord {
  id: string;
  user_id: string;
  ticker: string;
  fecha: string;
  monto_por_accion: number;
  cantidad_acciones: number;
  total_cobrado: number;
  moneda: Currency;
  tipo_cambio: number;
  total_en_ars: number;
  created_at: string;
}

export interface PriceSnapshot {
  id: string;
  user_id: string;
  fecha: string;
  valor_total_ars: number;
  tipo_cambio: number;
  created_at: string;
}

// ─── Trading Journal ──────────────────────────────────────────────────────────

export type TradeDirection = 'Long' | 'Short';
export type AccountType = 'Real' | 'Demo' | 'Fondeo' | 'Simulacion';
export type Timeframe = '1m' | '3m' | '5m' | '15m' | 'otro';
export type TradingSession = 'Pre-market' | 'New York Open' | 'Londres' | 'Asia' | 'Otra';
export type TradeResult = 'Profit' | 'Stop' | 'Breakeven';

export type EmotionPre =
  | 'Sereno'
  | 'Ansioso'
  | 'Confiado'
  | 'Dudando'
  | 'Sobreexcitado'
  | 'Cansado'
  | 'Enfocado'
  | 'Frustrado';

export type EmotionPost = EmotionPre | 'Aliviado' | 'Arrepentido' | 'Satisfecho' | 'Neutral' | 'Enojado';

export type EmotionalBalance = 'Positivo' | 'Negativo' | 'Neutro';

export type ExitReason =
  | 'Stop loss'
  | 'Take profit'
  | 'Manual - buena'
  | 'Manual - miedo'
  | 'Manual - codicia'
  | 'Timeout';

export interface Trade {
  id: string;
  user_id: string;
  fecha: string;
  hora_entrada: string;
  hora_salida: string;
  instrumento: string;
  tipo_cuenta: AccountType;
  nombre_cuenta: string;
  direccion: TradeDirection;
  cantidad: number;
  precio_entrada: number;
  precio_salida: number;
  stop_loss: number;
  take_profit: number;
  resultado_puntos: number;
  resultado_usd: number;
  comision: number;
  resultado_neto_usd: number;
  resultado_tipo: TradeResult;
  setup: string;
  razon_entrada: string;
  timeframe: Timeframe;
  sesion: string;
  contexto_macro: string;
  sentimiento_pre: EmotionPre;
  sentimiento_pre_intensidad: number;
  sentimiento_pre_notas: string;
  sentimiento_durante: EmotionPre;
  sentimiento_durante_intensidad: number;
  sentimiento_durante_notas: string;
  sentimiento_post: EmotionPost;
  sentimiento_post_intensidad: number;
  sentimiento_post_notas: string;
  balance_emocional: EmotionalBalance;
  siguio_el_plan: boolean;
  razon_salida: ExitReason;
  sobreopero: boolean;
  revenge_trade: boolean;
  calidad_entrada: number;
  calidad_salida: number;
  aprendizaje: string;
  errores: string;
  que_haria_diferente: string;
  imagenes: string[];
  created_at: string;
  updated_at: string;
}

export interface TradingSessionRecord {
  id: string;
  user_id: string;
  fecha: string;
  tipo_cuenta: AccountType;
  nombre_cuenta: string;
  total_trades: number;
  trades_ganadores: number;
  trades_perdedores: number;
  resultado_bruto_usd: number;
  comisiones_totales: number;
  resultado_neto_usd: number;
  drawdown_maximo_usd: number;
  mejor_trade_usd: number;
  peor_trade_usd: number;
  limite_trades_dia: number;
  respeto_limite: boolean;
  reglas_rotas: string[];
  estado_mental_general: 'Bueno' | 'Regular' | 'Malo';
  notas_del_dia: string;
  plan_manana: string;
  created_at: string;
}

export interface TradingRule {
  id: string;
  user_id: string;
  titulo: string;
  descripcion: string;
  activa: boolean;
  veces_rota: number;
  created_at: string;
}

// ─── Daily Goals ──────────────────────────────────────────────────────────────

export type GoalCategory = 'Desarrollo personal' | 'Operativa' | 'Aprendizaje' | 'Salud' | 'Otro';
export type GoalFrequency = 'Diaria' | 'Dias habiles' | 'Personalizada';

export interface DailyGoal {
  id: string;
  user_id: string;
  nombre: string;
  descripcion: string;
  categoria: GoalCategory;
  duracion_minutos: number;
  frecuencia: GoalFrequency;
  dias_semana: number[];
  activa: boolean;
  orden: number;
  icono: string;
  color: string;
  created_at: string;
}

export interface DailyGoalRecord {
  id: string;
  user_id: string;
  goal_id: string;
  fecha: string;
  completada: boolean;
  hora_completado: string | null;
  duracion_real_minutos: number | null;
  observacion: string;
  created_at: string;
}
