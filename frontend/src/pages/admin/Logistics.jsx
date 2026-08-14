import { useEffect, useState } from 'react';
import { Truck, Home, MapPin, Phone } from 'lucide-react';
import { adminService } from '../../services/adminService.js';
import { useLocale } from '../../hooks/useLocale.js';
import { todayISO } from '../../utils/format.js';
import LoadingSpinner from '../../components/common/LoadingSpinner.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

export default function Logistics() {
  const { lang, date } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);
  const [bookings, setBookings] = useState(null);
  const [mode, setMode] = useState('pickup'); // pickup | delivery

  const load = () => adminService.listBookings().then(setBookings);
  useEffect(() => { load(); }, []);
  if (!bookings) return <LoadingSpinner full />;

  const today = todayISO();
  const list = bookings.filter((b) =>
    mode === 'pickup' ? b.pickup_method === 'pickup' : b.return_method === 'delivery'
  );
  const todayList = list.filter((b) => (mode === 'pickup' ? b.booking_date : b.delivery_date || b.booking_date) === today);
  const upcoming = list.filter((b) => !todayList.includes(b) && b.order_status !== 'completed' && b.order_status !== 'cancelled');

  const advance = async (b) => {
    const next = mode === 'pickup'
      ? (b.order_status === 'awaiting_pickup' ? 'picked_up' : 'awaiting_pickup')
      : (b.order_status === 'out_for_delivery' ? 'completed' : 'out_for_delivery');
    await adminService.updateStatus(b.id, next);
    load();
  };

  const Card = ({ b }) => {
    const addr = mode === 'pickup' ? b.pickup_address : b.delivery_address;
    return (
      <div className="bg-white rounded-2xl shadow-card p-4">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-brand-700">{b.booking_number}</span>
          <StatusBadge status={b.order_status} />
        </div>
        <div className="mt-2 text-sm text-slate-700 font-medium">{b.customer_name}</div>
        <a href={`tel:${b.customer_phone}`} className="text-sm text-brand-600 flex items-center gap-1"><Phone size={13} /> {b.customer_phone}</a>
        {addr && (
          <div className="mt-1 text-sm text-slate-500 flex items-start gap-1">
            <MapPin size={14} className="mt-0.5 shrink-0" />
            {[addr.street, addr.village, addr.district, addr.province].filter(Boolean).join(', ')}
          </div>
        )}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-slate-400">{date(mode === 'pickup' ? b.booking_date : b.delivery_date || b.booking_date)}</span>
          <div className="flex gap-2">
            {addr?.maps && <a href={addr.maps} target="_blank" rel="noreferrer" className="btn-secondary py-1.5 px-3 text-xs">Maps</a>}
            <button onClick={() => advance(b)} className="btn-primary py-1.5 px-3 text-xs">{T('Update', 'ອັບເດດ')}</button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-slate-800">{T('Pickup & Delivery', 'ຮັບ ແລະ ສົ່ງ')}</h1>

      <div className="inline-flex rounded-xl bg-slate-200 p-1">
        <button onClick={() => setMode('pickup')} className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1 ${mode === 'pickup' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'}`}>
          <Truck size={16} /> {T('Pickup', 'ໄປຮັບ')}
        </button>
        <button onClick={() => setMode('delivery')} className={`px-4 py-2 rounded-lg text-sm font-semibold flex items-center gap-1 ${mode === 'delivery' ? 'bg-white shadow-sm text-brand-700' : 'text-slate-500'}`}>
          <Home size={16} /> {T('Delivery', 'ຈັດສົ່ງ')}
        </button>
      </div>

      <section>
        <h2 className="font-semibold text-slate-700 mb-2">{T('Today', 'ມື້ນີ້')} ({todayList.length})</h2>
        {todayList.length === 0 ? (
          <EmptyState icon={mode === 'pickup' ? Truck : Home} title={T('Nothing scheduled today', 'ບໍ່ມີລາຍການມື້ນີ້')} />
        ) : (
          <div className="grid sm:grid-cols-2 gap-3">{todayList.map((b) => <Card key={b.id} b={b} />)}</div>
        )}
      </section>

      {upcoming.length > 0 && (
        <section>
          <h2 className="font-semibold text-slate-700 mb-2">{T('Upcoming', 'ທີ່ຈະມາເຖິງ')} ({upcoming.length})</h2>
          <div className="grid sm:grid-cols-2 gap-3">{upcoming.map((b) => <Card key={b.id} b={b} />)}</div>
        </section>
      )}
    </div>
  );
}
