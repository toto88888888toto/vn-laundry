import { useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

// Edit per-item wash / iron prices. Saved to the catalogue; existing bookings
// keep their price snapshot, so changes only affect new bookings.
export default function Prices() {
  const { catalogue, reload } = useSettings();
  const toast = useToast();
  const { lang, tt } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);

  const db = adminService.readDb();
  const [items, setItems] = useState(db.clothing_items);

  const setPrice = (id, field, value) => {
    setItems((arr) => arr.map((it) => (it.id === id ? { ...it, [field]: Number(value) } : it)));
  };

  const saveAll = () => {
    items.forEach((it) => adminService.saveClothingItem(it.id, { wash_price: it.wash_price, iron_price: it.iron_price }));
    reload();
    toast.success(T('Prices saved', 'ບັນທຶກລາຄາແລ້ວ'));
  };

  const byCat = catalogue.categories.map((c) => ({
    cat: c,
    items: items.filter((it) => it.category_id === c.id),
  }));

  return (
    <div className="space-y-5 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">{T('Price Management', 'ຈັດການລາຄາ')}</h1>
        <button onClick={saveAll} className="btn-primary px-6">{T('Save', 'ບັນທຶກ')}</button>
      </div>
      <p className="text-sm text-slate-500">
        {T('Prices apply to new bookings only. Existing bookings keep their original price.',
          'ລາຄາໃຊ້ກັບການຈອງໃໝ່ເທົ່ານັ້ນ. ການຈອງເກົ່າຄົງລາຄາເດີມ.')}
      </p>

      {byCat.map(({ cat, items }) => (
        <div key={cat.id} className="bg-white rounded-2xl shadow-card p-4">
          <h2 className="font-bold text-slate-800 mb-3">{tt(cat, 'name')}</h2>
          <div className="space-y-2">
            <div className="hidden sm:grid grid-cols-[1fr,120px,120px] gap-2 text-xs text-slate-400 font-semibold px-1">
              <span>{T('Item', 'ລາຍການ')}</span>
              <span>{T('Wash', 'ຄ່າຊັກ')}</span>
              <span>{T('Iron', 'ຄ່າລີດ')}</span>
            </div>
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-2 sm:grid-cols-[1fr,120px,120px] gap-2 items-center">
                <span className="text-sm text-slate-700 col-span-2 sm:col-span-1">{tt(it, 'name')}</span>
                <input type="number" className="input py-2" value={it.wash_price} onChange={(e) => setPrice(it.id, 'wash_price', e.target.value)} />
                <input type="number" className="input py-2" value={it.iron_price} onChange={(e) => setPrice(it.id, 'iron_price', e.target.value)} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
