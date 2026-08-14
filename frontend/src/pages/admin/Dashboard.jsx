import { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarDays, Loader, PackageCheck, Truck, Home, Wallet, CheckCircle2, TrendingUp,
} from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import { todayISO } from '../../utils/format.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const ACTIVE = ['pending', 'confirmed', 'awaiting_pickup', 'picked_up', 'received', 'washing', 'drying', 'ironing', 'folding'];

export default function Dashboard() {
  const { lang, money, date } = useLocale();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    adminService.listBookings().then(setBookings);
  }, []);

  const stats = useMemo(() => {
    if (!bookings) return null;
    const today = todayISO();
    const isToday = (d) => d === today;
    const paid = (b) => b.payment_status === 'paid';
    return {
      todayBookings: bookings.filter((b) => isToday(b.created_at?.slice(0, 10))).length,
      processing: bookings.filter((b) => ACTIVE.includes(b.order_status)).length,
      ready: bookings.filter((b) => b.order_status === 'ready').length,
      pickupToday: bookings.filter((b) => b.pickup_method === 'pickup' && isToday(b.booking_date)).length,
      deliveryToday: bookings.filter((b) => b.return_method === 'delivery' && isToday(b.delivery_date || b.booking_date)).length,
      pendingPayment: bookings.filter((b) => b.payment_status !== 'paid' && b.order_status !== 'cancelled').length,
      completedToday: bookings.filter((b) => b.order_status === 'completed' && isToday(b.booking_date)).length,
      revenueToday: bookings
        .filter((b) => paid(b) && isToday(b.created_at?.slice(0, 10)))
        .reduce((s, b) => s + b.total, 0),
      byStatus: bookings.reduce((acc, b) => {
        acc[b.order_status] = (acc[b.order_status] || 0) + 1;
        return acc;
      }, {}),
      popular: (() => {
        const m = {};
        bookings.forEach((b) => {
          const key = lang === 'lo' ? b.service_name_snapshot_lo : b.service_name_snapshot_en;
          const name = key || b.service_type;
          m[name] = (m[name] || 0) + 1;
        });
        return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 5);
      })(),
    };
  }, [bookings, lang]);

  if (!bookings || !stats) return <LoadingSpinner full />;

  const T = (en, lo) => (lang === 'lo' ? lo : en);

  const cards = [
    { icon: CalendarDays, label: T("Today's Bookings", 'ການຈອງມື້ນີ້'), value: stats.todayBookings, color: 'bg-brand-500' },
    { icon: Loader, label: T('Processing', 'ກຳລັງດຳເນີນ'), value: stats.processing, color: 'bg-indigo-500' },
    { icon: PackageCheck, label: T('Ready', 'ພ້ອມແລ້ວ'), value: stats.ready, color: 'bg-emerald-500' },
    { icon: Truck, label: T('Pickup Today', 'ຮັບມື້ນີ້'), value: stats.pickupToday, color: 'bg-amber-500' },
    { icon: Home, label: T('Delivery Today', 'ສົ່ງມື້ນີ້'), value: stats.deliveryToday, color: 'bg-teal-500' },
    { icon: Wallet, label: T('Pending Payment', 'ລໍຖ້າຊຳລະ'), value: stats.pendingPayment, color: 'bg-red-500' },
    { icon: CheckCircle2, label: T('Completed Today', 'ສຳເລັດມື້ນີ້'), value: stats.completedToday, color: 'bg-green-600' },
    { icon: TrendingUp, label: T('Revenue Today', 'ລາຍຮັບມື້ນີ້'), value: money(stats.revenueToday), color: 'bg-brand-700', wide: true },
  ];

  const recent = [...bookings].slice(0, 6);

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">{T('Dashboard', 'ພາບລວມ')}</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {cards.map((c) => (
          <div key={c.label} className={`bg-white rounded-2xl shadow-card p-4 ${c.wide ? 'col-span-2 md:col-span-1' : ''}`}>
            <div className={`h-10 w-10 rounded-xl ${c.color} text-white flex items-center justify-center mb-2`}>
              <c.icon size={20} />
            </div>
            <div className="text-2xl font-extrabold text-slate-800 tabular-nums">{c.value}</div>
            <div className="text-xs text-slate-500">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Orders by status */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h2 className="font-bold text-slate-800 mb-3">{T('Orders by Status', 'ຄຳສັ່ງຕາມສະຖານະ')}</h2>
          <BarList data={Object.entries(stats.byStatus)} total={bookings.length} labelMode="status" />
        </div>
        {/* Popular services */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h2 className="font-bold text-slate-800 mb-3">{T('Popular Services', 'ບໍລິການຍອດນິຍົມ')}</h2>
          <BarList data={stats.popular} total={bookings.length} />
        </div>
      </div>

      {/* Recent bookings */}
      <div className="bg-white rounded-2xl shadow-card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-slate-800">{T('Recent Bookings', 'ການຈອງລ່າສຸດ')}</h2>
          <button onClick={() => navigate('/admin/bookings')} className="text-sm text-brand-600 font-semibold">
            {T('View all', 'ເບິ່ງທັງໝົດ')}
          </button>
        </div>
        {recent.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">{T('No bookings yet', 'ຍັງບໍ່ມີການຈອງ')}</p>
        ) : (
          <div className="space-y-2">
            {recent.map((b) => (
              <button
                key={b.id}
                onClick={() => navigate('/admin/bookings', { state: { open: b.id } })}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-50 text-left"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-brand-700 text-sm">{b.booking_number}</div>
                  <div className="text-xs text-slate-500">{b.customer_name} · {date(b.booking_date)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-700 tabular-nums">{money(b.total)}</span>
                  <StatusBadge status={b.order_status} />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BarList({ data, total, labelMode }) {
  const { lang } = useLocale();
  if (!data.length) return <p className="text-sm text-slate-400 py-4">—</p>;
  const max = Math.max(...data.map(([, v]) => v), 1);
  return (
    <div className="space-y-2">
      {data.map(([label, value]) => (
        <div key={label}>
          <div className="flex justify-between text-xs text-slate-600 mb-1">
            <span className="capitalize">{labelMode === 'status' ? label.replace(/_/g, ' ') : label}</span>
            <span className="font-semibold">{value}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(value / max) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
