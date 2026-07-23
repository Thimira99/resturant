import { NavLink, Outlet } from 'react-router-dom';
import {
  CalendarCheck2,
  LayoutDashboard,
  LogOut,
  Receipt,
  UtensilsCrossed,
  Wallet,
  BarChart3,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/reservations', label: 'Reservations', icon: CalendarCheck2 },
  {
    to: '/restaurant-bills',
    label: 'Restaurant Bills',
    icon: UtensilsCrossed,
  },
  { to: '/expenses', label: 'Expenses', icon: Wallet },
  { to: '/reports', label: 'Monthly Reports', icon: BarChart3 },
];

export function Layout() {
  const { admin, logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-surface">
      <aside className="w-64 shrink-0 sticky top-0 h-screen flex flex-col bg-white/70 backdrop-blur-xl border-r border-black/[0.06]">
        <div className="px-6 py-7">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-[10px] bg-ink flex items-center justify-center text-white">
              <Receipt size={17} strokeWidth={2} />
            </div>
            <div>
              <p className="text-[13px] font-semibold text-ink leading-tight tracking-tight">
                Cabana Billing
              </p>
              <p className="text-[11px] text-ink-faint leading-tight">
                Resort management
              </p>
            </div>
          </div>
        </div>
        <nav className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                clsx(
                  'flex items-center gap-3 rounded-full px-4 py-2.5 text-[13px] font-medium transition-all duration-200 ease-apple',
                  isActive
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-ink-muted hover:bg-black/[0.04] hover:text-ink'
                )
              }
            >
              <item.icon size={16} strokeWidth={2} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 mt-auto">
          <div className="flex items-center justify-between rounded-2xl px-3.5 py-3 bg-black/[0.03]">
            <div className="min-w-0">
              <p className="text-[13px] font-medium text-ink truncate">
                {admin?.displayName}
              </p>
              <p className="text-[11px] text-ink-faint">Admin</p>
            </div>
            <button
              onClick={logout}
              className="text-ink-faint hover:text-red-500 transition-colors shrink-0 ml-2"
              title="Log out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-6xl px-8 py-10 animate-fadeIn">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
