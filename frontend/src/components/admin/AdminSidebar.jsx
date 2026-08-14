import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, CalendarClock, Users, Truck, Sparkles, Shirt, Tag,
  CreditCard, BarChart3, Settings, LogOut, Waves, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';
import LanguageSwitcher from '../common/LanguageSwitcher.jsx';

// Nav items with the roles allowed to see them.
const NAV = [
  { to: '/admin', end: true, icon: LayoutDashboard, key: 'dashboard', roles: ['super_admin', 'manager', 'staff'] },
  { to: '/admin/bookings', icon: CalendarClock, key: 'bookings', roles: ['super_admin', 'manager', 'staff'] },
  { to: '/admin/customers', icon: Users, key: 'customers', roles: ['super_admin', 'manager'] },
  { to: '/admin/logistics', icon: Truck, key: 'logistics', roles: ['super_admin', 'manager', 'staff', 'driver'] },
  { to: '/admin/services', icon: Sparkles, key: 'services', roles: ['super_admin', 'manager'] },
  { to: '/admin/prices', icon: Tag, key: 'prices', roles: ['super_admin', 'manager'] },
  { to: '/admin/payments', icon: CreditCard, key: 'payments', roles: ['super_admin', 'manager'] },
  { to: '/admin/reports', icon: BarChart3, key: 'reports', roles: ['super_admin', 'manager'] },
  { to: '/admin/settings', icon: Settings, key: 'settings', roles: ['super_admin'] },
];

const LABELS = {
  dashboard: { en: 'Dashboard', lo: 'ພາບລວມ', zh: '仪表盘' },
  bookings: { en: 'Bookings', lo: 'ການຈອງ', zh: '订单管理' },
  customers: { en: 'Customers', lo: 'ລູກຄ້າ', zh: '客户' },
  logistics: { en: 'Pickup & Delivery', lo: 'ຮັບ ແລະ ສົ່ງ', zh: '取送管理' },
  services: { en: 'Services', lo: 'ບໍລິການ', zh: '服务' },
  prices: { en: 'Prices', lo: 'ລາຄາ', zh: '价格' },
  payments: { en: 'Payments', lo: 'ການຊຳລະ', zh: '付款' },
  reports: { en: 'Reports', lo: 'ລາຍງານ', zh: '报表' },
  settings: { en: 'Settings', lo: 'ຕັ້ງຄ່າ', zh: '设置' },
};

const LOGOUT_LABEL = { en: 'Log out', lo: 'ອອກຈາກລະບົບ', zh: '退出登录' };

export default function AdminSidebar({ onClose }) {
  const { lang } = useLocale();
  const { catalogue } = useSettings();
  const { admin, logout } = useAdminAuth();
  const { tt } = useLocale();
  const navigate = useNavigate();
  const biz = catalogue?.businessSettings;

  const items = NAV.filter((n) => n.roles.includes(admin?.role));

  return (
    <div className="h-full flex flex-col bg-slate-900 text-slate-300 w-64">
      <div className="h-16 flex items-center gap-2 px-4 border-b border-slate-800">
        <div className="h-9 w-9 rounded-xl bg-brand-500 text-white flex items-center justify-center">
          <Waves size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-white font-bold text-sm truncate">{biz ? tt(biz, 'business_name') : 'VN Laundry'}</div>
          <div className="text-[11px] text-slate-400">Admin</div>
        </div>
        {onClose && (
          <button onClick={onClose} className="lg:hidden text-slate-400">
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
        {items.map(({ to, end, icon: Icon, key }) => (
          <NavLink
            key={key}
            to={to}
            end={end}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive ? 'bg-brand-500 text-white' : 'hover:bg-slate-800'
              }`
            }
          >
            <Icon size={18} />
            {LABELS[key][lang] || LABELS[key].en}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-slate-800 space-y-3">
        <LanguageSwitcher />
        <div className="text-xs text-slate-400 px-1">
          {admin?.name} · <span className="capitalize">{admin?.role?.replace('_', ' ')}</span>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/admin/login');
          }}
          className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-1"
        >
          <LogOut size={16} /> {LOGOUT_LABEL[lang] || LOGOUT_LABEL.en}
        </button>
      </div>
    </div>
  );
}
