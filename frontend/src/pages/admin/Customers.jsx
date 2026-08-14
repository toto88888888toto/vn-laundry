import { useEffect, useMemo, useState } from 'react';
import { Search, User } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

// Customers are derived from bookings (grouped by phone).
export default function Customers() {
  const { lang, money, date } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);
  const [bookings, setBookings] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => { adminService.listBookings().then(setBookings); }, []);

  const customers = useMemo(() => {
    if (!bookings) return [];
    const map = {};
    bookings.forEach((b) => {
      const key = b.customer_phone || b.customer_name;
      if (!map[key]) {
        map[key] = { name: b.customer_name, phone: b.customer_phone, email: b.customer_email, orders: 0, spend: 0, last: b.booking_date };
      }
      map[key].orders += 1;
      if (b.payment_status === 'paid') map[key].spend += b.total;
      if (b.booking_date > map[key].last) map[key].last = b.booking_date;
    });
    return Object.values(map).sort((a, b) => b.orders - a.orders);
  }, [bookings]);

  if (!bookings) return <LoadingSpinner full />;

  const filtered = customers.filter((c) =>
    `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{T('Customers', 'ລູກຄ້າ')}</h1>

      <div className="relative max-w-sm">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9 py-2.5" placeholder={T('Search', 'ຄົ້ນຫາ')} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={User} title={T('No customers yet', 'ຍັງບໍ່ມີລູກຄ້າ')} />
      ) : (
        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-left">
                <tr>
                  <th className="px-4 py-3 font-semibold">{T('Name', 'ຊື່')}</th>
                  <th className="px-4 py-3 font-semibold">{T('Phone', 'ເບີໂທ')}</th>
                  <th className="px-4 py-3 font-semibold">{T('Orders', 'ຄຳສັ່ງ')}</th>
                  <th className="px-4 py-3 font-semibold">{T('Total Spend', 'ຍອດໃຊ້ຈ່າຍ')}</th>
                  <th className="px-4 py-3 font-semibold">{T('Last Booking', 'ຈອງລ່າສຸດ')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((c, i) => (
                  <tr key={i} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-800">{c.name}</td>
                    <td className="px-4 py-3 text-slate-600">{c.phone}</td>
                    <td className="px-4 py-3 text-slate-600">{c.orders}</td>
                    <td className="px-4 py-3 font-semibold tabular-nums">{money(c.spend)}</td>
                    <td className="px-4 py-3 text-slate-600">{date(c.last)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
