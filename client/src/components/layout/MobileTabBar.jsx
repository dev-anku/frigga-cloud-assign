import { NavLink } from 'react-router-dom';
import { Briefcase, CircleUserRound, LayoutDashboard } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/account', label: 'Account', icon: CircleUserRound },
];

export function MobileTabBar() {
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Main"
    >
      <div className="flex items-stretch">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex h-14 flex-1 flex-col items-center justify-center gap-1 text-meta transition-colors',
                isActive ? 'text-pine' : 'text-muted hover:text-ink',
              )
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
