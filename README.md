# TradeCore

Aplicación de gestión financiera personal con tres módulos integrados:

- **Portfolio Manager** — CEDEARs, ETFs, acciones ARG, FCI, bonos y cash
- **Trading Journal** — Bitácora de scalping con seguimiento emocional profundo
- **Metas Diarias** — Hábitos con calendario heatmap y correlación con resultados de trading

## Stack

- React 18 + TypeScript (strict) + Vite
- Tailwind CSS v3 (dark mode por defecto)
- Supabase (PostgreSQL + Auth + Storage)
- Recharts, @hello-pangea/dnd, SheetJS (xlsx)

---

## Instalación

### 1. Clonar y dependencias

```bash
git clone <repo>
cd TradeCore
npm install
```

### 2. Variables de entorno

Copiar `.env` y completar con tus credenciales de Supabase:

```
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```

Encontrás estos valores en **Supabase → Settings → API**.

### 3. Base de datos

En Supabase, ir a **SQL Editor** y ejecutar el archivo:

```
supabase/migrations/001_initial_schema.sql
```

Esto crea las 10 tablas, habilita RLS y define todas las políticas de seguridad.

### 4. Storage (imágenes de trades)

En **Supabase → Storage**, crear un bucket llamado `trade-screenshots` (privado).

Luego ejecutar en el SQL Editor:

```sql
insert into storage.buckets (id, name, public)
values ('trade-screenshots', 'trade-screenshots', false);

create policy "trade_screenshots_upload" on storage.objects
  for insert with check (auth.uid()::text = (storage.foldername(name))[1]);

create policy "trade_screenshots_view" on storage.objects
  for select using (auth.uid()::text = (storage.foldername(name))[1]);

create policy "trade_screenshots_delete" on storage.objects
  for delete using (auth.uid()::text = (storage.foldername(name))[1]);
```

### 5. Autenticación

En **Supabase → Authentication → Providers**, asegurarse de que **Email** esté habilitado.

Para desarrollo local, en **Authentication → URL Configuration**:
- Site URL: `http://localhost:5173`

### 6. Correr en desarrollo

```bash
npm run dev
```

Abrir `http://localhost:5173`.

---

## Estructura del proyecto

```
src/
├── lib/
│   ├── supabase.ts       # Cliente Supabase
│   ├── types.ts          # Tipos TypeScript
│   ├── utils.ts          # Helpers (formatCurrency, formatDate, etc.)
│   └── seedData.ts       # Datos de ejemplo para onboarding
├── contexts/
│   ├── AuthContext.tsx   # user, session, signIn, signUp, signOut
│   └── AppContext.tsx    # darkMode, tipoCambio
├── hooks/
│   ├── usePortfolio.ts   # usePositions, useMovements, useThesisNotes, useDividends, usePriceSnapshots
│   ├── useTrading.ts     # useTrades, useTradingRules, useTradingSessions
│   ├── useGoals.ts       # useDailyGoals, useGoalRecords, useGoalRecordsRange
│   └── useOnboarding.ts  # Seed de datos de ejemplo
├── components/
│   ├── shared/
│   │   ├── UI.tsx        # Card, Button, Modal, Badge, StatCard, etc.
│   │   └── Toast.tsx     # Sistema de notificaciones
│   ├── layout/
│   │   ├── Sidebar.tsx   # Navegación desktop
│   │   └── MobileNav.tsx # Tab bar mobile
│   └── auth/
│       ├── LoginPage.tsx
│       └── OnboardingWizard.tsx
└── pages/
    ├── Home.tsx
    ├── portfolio/        # Dashboard, Positions, Movements, Dividends, Thesis, Settings
    ├── trading/          # Dashboard, NewTrade, TradeHistory, Analysis, DailySession, Rules
    └── goals/            # Today, Calendar, Stats, Settings
```

---

## Tablas de la base de datos

| Tabla | Descripción |
|-------|-------------|
| `positions` | Posiciones del portafolio |
| `movements` | Movimientos (compras, ventas, dividendos) |
| `thesis_notes` | Tesis de inversión por ticker |
| `dividend_records` | Dividendos cobrados |
| `price_snapshots` | Snapshots diarios del valor total |
| `trades` | Operaciones de trading con datos emocionales |
| `trading_sessions` | Sesión diaria (límites, reglas rotas, plan) |
| `trading_rules` | Reglas personales de trading |
| `daily_goals` | Configuración de metas diarias |
| `daily_goal_records` | Registros de completitud por día |

Todas las tablas tienen RLS habilitado. Cada usuario solo accede a sus propios datos vía `user_id = auth.uid()`.

---

## Build para producción

```bash
npm run build
```

El output queda en `dist/`. Puede desplegarse en Vercel, Netlify o cualquier hosting estático.

En Vercel: conectar el repo, configurar las variables de entorno, y listo.
