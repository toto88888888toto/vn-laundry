import { NavLink } from 'react-router-dom';
import { Home, CalendarPlus, ClipboardList, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const items = [
  { to: '/', icon: Home, key: 'home', end: true },
  { to: '/book', icon: CalendarPlus, key: 'book' },
  { to: '/orders', icon: ClipboardList, key: 'orders' },
  { to: '/profile', icon: User, key: 'profile' },
];

// Mobile bottom navigation (customer). Hidden on md+ (desktop uses header).
export default function BottomNavigation() {
  const { t } = useTranslation();
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-100 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto max-w-3xl grid grid-cols-4">
        {items.map(({ to, icon: Icon, key, end }) => (
          <NavLink
            key={key}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium ${
                isActive ? 'text-brand-600' : 'text-slate-400'
              }`
            }
          >
            <Icon size={22} />
            {t(`nav.${key}`)}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
