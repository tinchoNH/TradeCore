import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Briefcase, TrendingUp, Target } from 'lucide-react';

const tabs = [
  { to: '/', icon: LayoutDashboard, label: 'Inicio' },
  { to: '/portfolio', icon: Briefcase, label: 'Portfolio' },
  { to: '/trading', icon: TrendingUp, label: 'Trading' },
  { to: '/goals', icon: Target, label: 'Metas' },
];

export function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-gray-900 border-t border-gray-700/50 flex">
      {tabs.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center py-2.5 text-[10px] font-medium transition-colors ${
              isActive ? 'text-indigo-400' : 'text-gray-500 hover:text-gray-300'
            }`
          }
        >
          <Icon size={20} className="mb-0.5" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
