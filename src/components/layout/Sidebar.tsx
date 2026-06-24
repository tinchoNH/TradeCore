import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  BookOpen,
  CheckSquare,
  ChevronRight,
  Sun,
  Moon,
  LogOut,
  BarChart2,
  Briefcase,
  Target,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useApp } from '../../contexts/AppContext';

const navGroups = [
  {
    label: 'General',
    items: [{ to: '/', icon: LayoutDashboard, label: 'Dashboard' }],
  },
  {
    label: 'Portfolio',
    items: [
      { to: '/portfolio', icon: Briefcase, label: 'Dashboard' },
      { to: '/portfolio/positions', icon: BarChart2, label: 'Posiciones' },
      { to: '/portfolio/movements', icon: TrendingUp, label: 'Movimientos' },
      { to: '/portfolio/dividends', icon: ChevronRight, label: 'Dividendos' },
      { to: '/portfolio/thesis', icon: BookOpen, label: 'Tesis' },
      { to: '/portfolio/settings', icon: ChevronRight, label: 'Configuración' },
    ],
  },
  {
    label: 'Trading Journal',
    items: [
      { to: '/trading', icon: BarChart2, label: 'Dashboard' },
      { to: '/trading/new', icon: TrendingUp, label: 'Registrar Trade' },
      { to: '/trading/history', icon: BookOpen, label: 'Historial' },
      { to: '/trading/analysis', icon: ChevronRight, label: 'Análisis' },
      { to: '/trading/session', icon: ChevronRight, label: 'Sesión Diaria' },
      { to: '/trading/rules', icon: ChevronRight, label: 'Mis Reglas' },
    ],
  },
  {
    label: 'Metas Diarias',
    items: [
      { to: '/goals', icon: Target, label: 'Hoy' },
      { to: '/goals/calendar', icon: CheckSquare, label: 'Calendario' },
      { to: '/goals/stats', icon: BarChart2, label: 'Estadísticas' },
      { to: '/goals/settings', icon: ChevronRight, label: 'Configurar Metas' },
    ],
  },
];

export function Sidebar() {
  const { signOut, user } = useAuth();
  const { darkMode, toggleDarkMode } = useApp();

  return (
    <aside className="hidden md:flex flex-col w-56 min-h-screen bg-gray-900 border-r border-gray-700/50 fixed left-0 top-0 bottom-0 z-40">
      {/* Logo */}
      <div className="px-4 py-5 border-b border-gray-700/50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
            <TrendingUp size={14} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-sm">TradeCore</span>
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-1 truncate">{user?.email}</p>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 scrollbar-thin">
        {navGroups.map((group) => (
          <div key={group.label} className="mb-4">
            <p className="px-4 text-[10px] font-semibold text-gray-600 uppercase tracking-widest mb-1">
              {group.label}
            </p>
            {group.items.map(({ to, icon: Icon, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/' || to === '/portfolio' || to === '/trading' || to === '/goals'}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-4 py-2 text-sm transition-colors ${
                    isActive
                      ? 'text-white bg-indigo-600/20 border-r-2 border-indigo-500'
                      : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'
                  }`
                }
              >
                <Icon size={14} />
                {label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-gray-700/50 p-3 flex items-center gap-2">
        <button
          onClick={toggleDarkMode}
          className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 text-xs transition-colors"
        >
          {darkMode ? <Sun size={13} /> : <Moon size={13} />}
          {darkMode ? 'Modo claro' : 'Modo oscuro'}
        </button>
        <button
          onClick={signOut}
          className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800 transition-colors"
          title="Cerrar sesión"
        >
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  );
}
