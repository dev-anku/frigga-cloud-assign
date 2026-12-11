import { NavLink } from 'react-router-dom';
import { Briefcase, CircleUserRound, LayoutDashboard, LogOut, Route } from 'lucide-react';
import { useAuth } from '../../context/auth-context.js';
import { cn } from '../../lib/cn.js';
import { getInitials } from '../../lib/initials.js';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/applications', label: 'Applications', icon: Briefcase },
  { to: '/account', label: 'Account', icon: CircleUserRound },
];

export function Sidebar() {
  const { user, logout } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[220px] flex-col border-r border-line bg-surface md:flex">
      <div className="flex items-center gap-2 px-6 py-6">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pine text-white">
          <Route className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-section text-ink">JobTrail</span>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3" aria-label="Main">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'flex h-10 items-center gap-3 rounded-control px-3 text-label transition-colors',
                isActive
                  ? 'bg-pine/10 font-semibold text-pine'
                  : 'text-muted hover:bg-paper hover:text-ink',
              )
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-3 py-4">
        <div className="flex items-center gap-3 px-2 py-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine/10 text-label font-semibold text-pine">
            {getInitials(user?.name)}
          </span>
          <div className="min-w-0">
            <p className="truncate text-label text-ink">{user?.name}</p>
            <p className="truncate text-meta text-muted">{user?.email}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          className="mt-1 flex h-9 w-full items-center gap-3 rounded-control px-3 text-label text-muted transition-colors hover:bg-paper hover:text-ink"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
}
