import { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

const PAYMENT_STATUSES = ['unpaid', 'pending', 'paid', 'partially_paid', 'refunded'];

export default function Payments() {
  const { lang, money, date } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);
  const [bookings, setBookings] = useState(null);
  const [filter, setFilter] = useState('all');

  const load = () => adminService.listBookings().then(setBookings);
  useEffect(() => { load(); }, []);
  if (!bookings) return <LoadingSpinner full />;

  const list = bookings.filter((b) => filter === 'all' || b.payment_status === filter);
  const outstanding = bookings
    .filter((b) => b.payment_status !== 'paid' && b.order_status !== 'cancelled')
    .reduce((s, b) => s + b.total, 0);
  const collected = bookings.filter((b) => b.payment_status === 'paid').reduce((s, b) => s + b.total, 0);

  const setStatus = async (id, ps) => {
    await adminService.updatePaymentStatus(id, ps);
    load();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{T('Payments', 'ການຊຳລະ')}</h1>

      <div className="grid grid-cols-2 gap-3 max-w-md">
        <div className="bg-white rounded-2xl shadow-card p-4">
          <div className="text-xs text-slate-500">{T('Collected', 'ຮັບແລ້ວ')}</div>
          <div className="text-xl font-extrabold text-emerald-600 tabular-nums">{money(collected)}</div>
        </div>
        <div className="bg-white rounded-2xl shadow-card p-4">
          <div className="text-xs text-slate-500">{T('Outstanding', 'ຄ້າງຊຳລະ')}</div>
          <div className="text-xl font-extrabold text-red-500 tabular-nums">{money(outstanding)}</div>
        </div>
      </div>

      <select className="input py-2.5 w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
        <option value="all">{T('All', 'ທັງໝົດ')}</option>
        {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
      </select>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-3 font-semibold">{T('Number', 'ເລກທີ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Customer', 'ລູກຄ້າ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Total', 'ລວມ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Method', 'ວິທີ')}</th>
                <th className="px-4 py-3 font-semibold">{T('Status', 'ສະຖານະ')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-brand-700">{b.booking_number}</td>
                  <td className="px-4 py-3 text-slate-700">{b.customer_name}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums">{money(b.total)}</td>
                  <td className="px-4 py-3 text-xs text-slate-500 capitalize">{b.payment_method.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-3">
                    <select
                      className="input py-1.5 text-xs w-auto capitalize"
                      value={b.payment_status}
                      onChange={(e) => setStatus(b.id, e.target.value)}
                    >
                      {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {list.length === 0 && <p className="text-center text-slate-400 py-10">—</p>}
      </div>
    </div>
  );
}
