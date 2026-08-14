import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import { todayISO } from '../../utils/format.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';

export default function Reports() {
  const { lang, money } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);
  const [bookings, setBookings] = useState(null);
  const [from, setFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(todayISO());

  useEffect(() => { adminService.listBookings().then(setBookings); }, []);

  const inRange = useMemo(() => {
    if (!bookings) return [];
    return bookings.filter((b) => b.booking_date >= from && b.booking_date <= to);
  }, [bookings, from, to]);

  if (!bookings) return <LoadingSpinner full />;

  const paid = inRange.filter((b) => b.payment_status === 'paid');
  const revenue = paid.reduce((s, b) => s + b.total, 0);
  const summary = {
    bookings: inRange.length,
    revenue,
    avg: inRange.length ? Math.round(revenue / Math.max(paid.length, 1)) : 0,
    pieces: inRange.reduce((s, b) => s + (b.actual_pieces || b.estimated_pieces || 0), 0),
    pickup: inRange.filter((b) => b.pickup_method === 'pickup').length,
    delivery: inRange.filter((b) => b.return_method === 'delivery').length,
  };

  const exportCSV = () => {
    const headers = ['Booking Number', 'Date', 'Customer', 'Phone', 'Service', 'Pieces', 'Total', 'Payment', 'Status'];
    const rows = inRange.map((b) => [
      b.booking_number, b.booking_date, b.customer_name, b.customer_phone,
      b.service_name_snapshot_en || b.service_type, b.estimated_pieces, b.total,
      b.payment_status, b.order_status,
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vn-report-${from}-to-${to}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cards = [
    [T('Total Bookings', 'ການຈອງທັງໝົດ'), summary.bookings],
    [T('Total Revenue', 'ລາຍຮັບທັງໝົດ'), money(summary.revenue)],
    [T('Avg Order Value', 'ຄ່າສະເລ່ຍ/ຄຳສັ່ງ'), money(summary.avg)],
    [T('Total Pieces', 'ຈຳນວນຜ້າ'), summary.pieces],
    [T('Pickup Orders', 'ຄຳສັ່ງໄປຮັບ'), summary.pickup],
    [T('Delivery Orders', 'ຄຳສັ່ງຈັດສົ່ງ'), summary.delivery],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-800">{T('Reports', 'ລາຍງານ')}</h1>
        <button onClick={exportCSV} className="btn-primary px-5"><Download size={18} /> {T('Export CSV', 'ສົ່ງອອກ CSV')}</button>
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="label">{T('From', 'ຈາກ')}</label>
          <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="label">{T('To', 'ຫາ')}</label>
          <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {cards.map(([label, value]) => (
          <div key={label} className="bg-white rounded-2xl shadow-card p-4">
            <div className="text-xs text-slate-500">{label}</div>
            <div className="text-2xl font-extrabold text-slate-800 tabular-nums">{value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
