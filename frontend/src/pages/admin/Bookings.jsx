import { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import { todayISO } from '../../utils/format.js';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import BookingDrawer from '../../components/admin/BookingDrawer.jsx';

const STATUSES = [
  'pending', 'confirmed', 'awaiting_pickup', 'picked_up', 'received',
  'washing', 'drying', 'ironing', 'folding', 'ready', 'out_for_delivery',
  'completed', 'cancelled', 'on_hold',
];

export default function Bookings() {
  const { lang, money, date } = useLocale();
  const { state } = useLocation();
  const [all, setAll] = useState(null);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [openId, setOpenId] = useState(state?.open || null);

  const load = () => adminService.listBookings().then(setAll);
  useEffect(() => { load(); }, []);

  const T = (en, lo) => (lang === 'lo' ? lo : en);

  const filtered = useMemo(() => {
    if (!all) return [];
    const today = todayISO();
    return all.filter((b) => {
      if (statusFilter !== 'all' && b.order_status !== statusFilter) return false;
      if (dateFilter === 'today' && b.booking_date !== today) return false;
      if (dateFilter === 'week') {
        const d = new Date(b.booking_date);
        const now = new Date();
        const diff = (d - now) / 86400000;
        if (diff < -1 || diff > 7) return false;
      }
      if (query) {
        const q = query.toLowerCase();
        const hay = `${b.booking_number} ${b.customer_name} ${b.customer_phone}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [all, statusFilter, dateFilter, query]);

  if (!all) return <LoadingSpinner full />;

  const openBooking = all.find((b) => b.id === openId);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">{T('Bookings', 'ການຈອງ')}</h1>
        <span className="text-sm text-slate-400">{filtered.length}</span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="input pl-9 py-2.5"
            placeholder={T('Search number, name, phone', 'ຄົ້ນຫາເລກ, ຊື່, ເບີໂທ')}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <X size={16} />
            </button>
          )}
        </div>
        <select className="input py-2.5 w-auto" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
          <option value="all">{T('All dates', 'ທຸກວັນ')}</option>
          <option value="today">{T('Today', 'ມື້ນີ້')}</option>
          <option value="week">{T('This week', 'ອາທິດນີ້')}</option>
        </select>
        <select className="input py-2.5 w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">{T('All status', 'ທຸກສະຖານະ')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
          ))}
        </select>
      </div>

      {/* Desktop table */}
      <div className="hidden md:block bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">{T('Number', 'ເລກທີ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Customer', 'ລູກຄ້າ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Date', 'ວັນທີ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Pieces', 'ຈຳນວນ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Total', 'ລວມ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Payment', 'ຊຳລະ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Status', 'ສະຖານະ')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} onClick={() => setOpenId(b.id)} className="hover:bg-slate-50 cursor-pointer">
                  <td className="px-4 py-3 font-semibold text-brand-700">{b.booking_number}</td>
                  <td className="px-4 py-3">
                    <div className="text-slate-800">{b.customer_name}</div>
                    <div className="text-xs text-slate-400">{b.customer_phone}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{date(b.booking_date)}<br /><span className="text-xs text-slate-400">{b.booking_time}</span></td>
                  <td className="px-4 py-3 text-slate-600">{b.estimated_pieces}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800 tabular-nums">{money(b.total)}</td>
                  <td className="px-4 py-3 text-xs capitalize text-slate-600">{b.payment_status.replace('_', ' ')}</td>
                  <td className="px-4 py-3"><StatusBadge status={b.order_status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && <p className="text-center text-slate-400 py-10">{T('No bookings', 'ບໍ່ມີການຈອງ')}</p>}
      </div>

      {/* Mobile cards */}
      <div className="md:hidden space-y-2">
        {filtered.map((b) => (
          <button key={b.id} onClick={() => setOpenId(b.id)} className="w-full bg-white rounded-2xl shadow-card p-4 text-left">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-brand-700">{b.booking_number}</span>
              <StatusBadge status={b.order_status} />
            </div>
            <div className="flex items-center justify-between mt-1 text-sm">
              <span className="text-slate-500">{b.customer_name} · {date(b.booking_date)}</span>
              <span className="font-bold tabular-nums">{money(b.total)}</span>
            </div>
          </button>
        ))}
        {filtered.length === 0 && <p className="text-center text-slate-400 py-10">{T('No bookings', 'ບໍ່ມີການຈອງ')}</p>}
      </div>

      {openBooking && (
        <BookingDrawer
          booking={openBooking}
          onClose={() => setOpenId(null)}
          onChanged={() => load()}
        />
      )}
    </div>
  );
}
