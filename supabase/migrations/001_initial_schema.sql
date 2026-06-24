-- TradeCore - Migración inicial
-- Ejecutar en Supabase SQL Editor (Settings > SQL Editor)

-- ============================================================
-- EXTENSIONES
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLA: positions (Portafolio)
-- ============================================================
create table if not exists positions (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  ticker      text not null,
  nombre      text,
  tipo        text not null check (tipo in ('CEDEAR','ETF','Accion ARG','FCI','Bono','Cash')),
  categoria   text not null check (categoria in ('Core','Satellite')) default 'Core',
  sector      text,
  cantidad    numeric not null default 0,
  precio_promedio numeric not null default 0,
  precio_actual   numeric not null default 0,
  moneda      text not null check (moneda in ('ARS','USD')) default 'ARS',
  dividendo_yield numeric default 0,
  payout_ratio    numeric default 0,
  notas       text,
  activa      boolean default true,
  creado_en   timestamptz default now(),
  updated_at  timestamptz default now()
);

-- ============================================================
-- TABLA: movements (Movimientos del portafolio)
-- ============================================================
create table if not exists movements (
  id       uuid primary key default uuid_generate_v4(),
  user_id  uuid references auth.users(id) on delete cascade not null,
  fecha    date not null,
  ticker   text not null,
  tipo     text not null check (tipo in ('Compra','Venta','Dividendo','Split','Transferencia')),
  cantidad numeric not null default 0,
  precio   numeric not null default 0,
  total    numeric not null default 0,
  comision numeric default 0,
  moneda   text not null check (moneda in ('ARS','USD')) default 'ARS',
  notas    text,
  creado_en timestamptz default now()
);

-- ============================================================
-- TABLA: thesis_notes (Tesis de inversión)
-- ============================================================
create table if not exists thesis_notes (
  id               uuid primary key default uuid_generate_v4(),
  user_id          uuid references auth.users(id) on delete cascade not null,
  ticker           text not null,
  tesis            text,
  conviction       text check (conviction in ('Alta','Media','Baja')) default 'Media',
  estado           text check (estado in ('Mantener','Revisar','Reducir','Salir')) default 'Mantener',
  precio_objetivo  numeric,
  ultima_revision  date,
  creado_en        timestamptz default now(),
  updated_at       timestamptz default now(),
  unique (user_id, ticker)
);

-- ============================================================
-- TABLA: dividend_records (Dividendos cobrados)
-- ============================================================
create table if not exists dividend_records (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid references auth.users(id) on delete cascade not null,
  ticker     text not null,
  fecha      date not null,
  monto_usd  numeric not null default 0,
  acciones   numeric default 0,
  notas      text,
  creado_en  timestamptz default now()
);

-- ============================================================
-- TABLA: price_snapshots (Snapshots diarios del portafolio)
-- ============================================================
create table if not exists price_snapshots (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references auth.users(id) on delete cascade not null,
  fecha           date not null,
  valor_total_ars numeric not null default 0,
  creado_en       timestamptz default now(),
  unique (user_id, fecha)
);

-- ============================================================
-- TABLA: trades (Operaciones de trading)
-- ============================================================
create table if not exists trades (
  id                    uuid primary key default uuid_generate_v4(),
  user_id               uuid references auth.users(id) on delete cascade not null,
  fecha                 date not null,
  instrumento           text not null check (instrumento in ('MES','MNQ','ES','NQ')),
  direccion             text not null check (direccion in ('Long','Short')),
  contratos             int not null default 1,
  precio_entrada        numeric not null,
  precio_salida         numeric not null,
  resultado_puntos      numeric not null default 0,
  resultado_neto_usd    numeric not null default 0,
  resultado_tipo        text check (resultado_tipo in ('Win','Loss','BE')) not null,
  cuenta                text check (cuenta in ('Prop Firm','Live','Demo')) default 'Live',
  -- Contexto
  setup                 text,
  razon_entrada         text,
  timeframe             text check (timeframe in ('1m','3m','5m','15m','1h','4h')),
  sesion                text check (sesion in ('London','New York','Asia','Pre-market')),
  contexto_macro        text,
  -- Emociones PRE
  emocion_pre           text check (emocion_pre in ('Calmo','Enfocado','Ansioso','Eufórico','Miedoso','Frustrado','Confiado','Neutral')),
  intensidad_pre        int check (intensidad_pre between 1 and 10),
  notas_pre             text,
  -- Emociones DURANTE
  emocion_durante       text check (emocion_durante in ('Calmo','Enfocado','Ansioso','Eufórico','Miedoso','Frustrado','Confiado','Neutral')),
  intensidad_durante    int check (intensidad_durante between 1 and 10),
  notas_durante         text,
  -- Emociones POST
  emocion_post          text check (emocion_post in ('Satisfecho','Aliviado','Frustrado','Enojado','Neutral','Orgulloso','Arrepentido','Aprendizaje')),
  intensidad_post       int check (intensidad_post between 1 and 10),
  notas_post            text,
  balance_emocional     text check (balance_emocional in ('Positivo','Neutro','Negativo')),
  -- Evaluación
  siguio_plan           boolean default true,
  razon_salida          text check (razon_salida in ('Target alcanzado','Stop alcanzado','Salida manual','Trailing stop','Time stop')),
  fue_revenge_trade     boolean default false,
  sobreopero            boolean default false,
  calidad               int check (calidad between 1 and 5),
  que_salio_bien        text,
  que_mejorar           text,
  imagen_url            text,
  creado_en             timestamptz default now(),
  updated_at            timestamptz default now()
);

-- ============================================================
-- TABLA: trading_sessions (Sesión diaria de trading)
-- ============================================================
create table if not exists trading_sessions (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references auth.users(id) on delete cascade not null,
  fecha           date not null,
  limite_trades   int default 3,
  respeto_limite  boolean default true,
  reglas_rotas    text[] default '{}',
  estado_mental   text,
  notas           text,
  plan_manana     text,
  creado_en       timestamptz default now(),
  updated_at      timestamptz default now(),
  unique (user_id, fecha)
);

-- ============================================================
-- TABLA: trading_rules (Reglas de trading)
-- ============================================================
create table if not exists trading_rules (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  titulo      text not null,
  descripcion text,
  activa      boolean default true,
  veces_rota  int default 0,
  orden       int default 0,
  creado_en   timestamptz default now()
);

-- ============================================================
-- TABLA: daily_goals (Metas diarias)
-- ============================================================
create table if not exists daily_goals (
  id                  uuid primary key default uuid_generate_v4(),
  user_id             uuid references auth.users(id) on delete cascade not null,
  nombre              text not null,
  descripcion         text,
  categoria           text check (categoria in ('Desarrollo personal','Operativa','Aprendizaje','Salud','Otro')) default 'Desarrollo personal',
  duracion_minutos    int default 0,
  frecuencia          text check (frecuencia in ('Diaria','Dias habiles','Personalizada')) default 'Diaria',
  dias_semana         int[] default '{1,2,3,4,5,6,7}',
  activa              boolean default true,
  icono               text default 'Target',
  color               text default '#6366f1',
  orden               int default 0,
  creado_en           timestamptz default now()
);

-- ============================================================
-- TABLA: daily_goal_records (Registros de completitud)
-- ============================================================
create table if not exists daily_goal_records (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid references auth.users(id) on delete cascade not null,
  goal_id         uuid references daily_goals(id) on delete cascade not null,
  fecha           date not null,
  completada      boolean default false,
  hora_completado time,
  observacion     text,
  creado_en       timestamptz default now(),
  unique (user_id, goal_id, fecha)
);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

-- Habilitar RLS en todas las tablas
alter table positions           enable row level security;
alter table movements           enable row level security;
alter table thesis_notes        enable row level security;
alter table dividend_records    enable row level security;
alter table price_snapshots     enable row level security;
alter table trades              enable row level security;
alter table trading_sessions    enable row level security;
alter table trading_rules       enable row level security;
alter table daily_goals         enable row level security;
alter table daily_goal_records  enable row level security;

-- Políticas: cada usuario solo ve y modifica sus propios datos

-- positions
create policy "positions_own" on positions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- movements
create policy "movements_own" on movements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- thesis_notes
create policy "thesis_notes_own" on thesis_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- dividend_records
create policy "dividend_records_own" on dividend_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- price_snapshots
create policy "price_snapshots_own" on price_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- trades
create policy "trades_own" on trades for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- trading_sessions
create policy "trading_sessions_own" on trading_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- trading_rules
create policy "trading_rules_own" on trading_rules for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- daily_goals
create policy "daily_goals_own" on daily_goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- daily_goal_records
create policy "daily_goal_records_own" on daily_goal_records for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- STORAGE: bucket para screenshots de trades
-- ============================================================
-- Ejecutar esto por separado desde Supabase Storage o via API:
--
-- insert into storage.buckets (id, name, public) values ('trade-screenshots', 'trade-screenshots', false);
--
-- create policy "trade_screenshots_upload" on storage.objects
--   for insert with check (auth.uid()::text = (storage.foldername(name))[1]);
--
-- create policy "trade_screenshots_view" on storage.objects
--   for select using (auth.uid()::text = (storage.foldername(name))[1]);
--
-- create policy "trade_screenshots_delete" on storage.objects
--   for delete using (auth.uid()::text = (storage.foldername(name))[1]);
