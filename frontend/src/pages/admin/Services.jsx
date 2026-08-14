import { useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

export default function Services() {
  const { reload } = useSettings();
  const toast = useToast();
  const { lang, tt } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);

  const db = adminService.readDb();
  const [services, setServices] = useState(db.services);
  const [machines, setMachines] = useState(db.machines);
  const [extras, setExtras] = useState(db.extra_services);

  const toggle = (setter, list, id, field = 'active') =>
    setter(list.map((x) => (x.id === id ? { ...x, [field]: !x[field] } : x)));

  const saveAll = () => {
    services.forEach((s) => adminService.saveService(s.id, { active: s.active }));
    machines.forEach((m) => adminService.saveMachine(m.id, { active: m.active, wash_price: Number(m.wash_price), dry_price: Number(m.dry_price) }));
    extras.forEach((e) => adminService.saveExtra(e.id, { active: e.active, price: Number(e.price) }));
    reload();
    toast.success(T('Saved', 'ບັນທຶກແລ້ວ'));
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">{T('Services', 'ບໍລິການ')}</h1>
        <button onClick={saveAll} className="btn-primary px-6">{T('Save', 'ບັນທຶກ')}</button>
      </div>

      <div className="bg-white rounded-2xl shadow-card p-4">
        <h2 className="font-bold text-slate-800 mb-3">{T('Laundry Services', 'ບໍລິການຊັກ')}</h2>
        <div className="space-y-2">
          {services.map((s) => (
            <label key={s.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 cursor-pointer">
              <span className="text-sm font-medium text-slate-700">{tt(s, 'name')}</span>
              <input type="checkbox" className="h-5 w-5 accent-brand-500" checked={s.active} onChange={() => toggle(setServices, services, s.id)} />
            </label>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card p-4">
        <h2 className="font-bold text-slate-800 mb-3">{T('Machines', 'ເຄື່ອງຊັກ')}</h2>
        <div className="space-y-2">
          {machines.map((m) => (
            <div key={m.id} className="grid grid-cols-2 sm:grid-cols-[1fr,110px,110px,60px] gap-2 items-center">
              <span className="text-sm text-slate-700 col-span-2 sm:col-span-1">{tt(m, 'name')}</span>
              <input type="number" className="input py-2" value={m.wash_price} onChange={(e) => setMachines(machines.map((x) => x.id === m.id ? { ...x, wash_price: e.target.value } : x))} placeholder="wash" />
              <input type="number" className="input py-2" value={m.dry_price} onChange={(e) => setMachines(machines.map((x) => x.id === m.id ? { ...x, dry_price: e.target.value } : x))} placeholder="dry" />
              <input type="checkbox" className="h-5 w-5 accent-brand-500 justify-self-center" checked={m.active} onChange={() => toggle(setMachines, machines, m.id)} />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-card p-4">
        <h2 className="font-bold text-slate-800 mb-3">{T('Extra Services', 'ບໍລິການເສີມ')}</h2>
        <div className="space-y-2">
          {extras.map((e) => (
            <div key={e.id} className="grid grid-cols-2 sm:grid-cols-[1fr,120px,60px] gap-2 items-center">
              <span className="text-sm text-slate-700 col-span-2 sm:col-span-1">{tt(e, 'name')}</span>
              <input type="number" className="input py-2" value={e.price} onChange={(ev) => setExtras(extras.map((x) => x.id === e.id ? { ...x, price: ev.target.value } : x))} />
              <input type="checkbox" className="h-5 w-5 accent-brand-500 justify-self-center" checked={e.active} onChange={() => toggle(setExtras, extras, e.id)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
