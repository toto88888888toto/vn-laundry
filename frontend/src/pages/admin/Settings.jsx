import { useState } from 'react';
import { adminService } from '../../services/adminService.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useLocale } from '../../hooks/useLocale.js';

export default function Settings() {
  const { catalogue, reload } = useSettings();
  const toast = useToast();
  const { lang } = useLocale();
  const T = (en, lo) => (lang === 'lo' ? lo : en);

  const [biz, setBiz] = useState(catalogue.businessSettings);
  const [sys, setSys] = useState(catalogue.systemSettings);

  const bizFields = [
    ['business_name_en', T('Business Name (EN)', 'ຊື່ຮ້ານ (EN)')],
    ['business_name_lo', T('Business Name (LO)', 'ຊື່ຮ້ານ (ລາວ)')],
    ['slogan_en', T('Slogan (EN)', 'ຄຳຂວັນ (EN)')],
    ['slogan_lo', T('Slogan (LO)', 'ຄຳຂວັນ (ລາວ)')],
    ['phone', T('Phone', 'ເບີໂທ')],
    ['email', T('Email', 'ອີເມວ')],
    ['address_en', T('Address (EN)', 'ທີ່ຢູ່ (EN)')],
    ['address_lo', T('Address (LO)', 'ທີ່ຢູ່ (ລາວ)')],
    ['facebook_url', 'Facebook URL'],
    ['whatsapp_number', 'WhatsApp'],
    ['google_maps_url', 'Google Maps URL'],
    ['currency', T('Currency', 'ສະກຸນເງິນ')],
  ];

  const toggles = [
    ['guest_booking_enabled', T('Guest Booking', 'ຈອງແບບບໍ່ມີບັນຊີ')],
    ['pickup_enabled', T('Pickup', 'ບໍລິການໄປຮັບ')],
    ['delivery_enabled', T('Delivery', 'ບໍລິການຈັດສົ່ງ')],
    ['self_service_enabled', T('Self-Service', 'ບໍລິການຊັກເອງ')],
    ['ironing_enabled', T('Ironing', 'ລີດຜ້າ')],
    ['express_enabled', T('Express', 'ບໍລິການດ່ວນ')],
    ['piece_booking_enabled', T('Piece Booking', 'ຈອງຕາມຕົວ')],
    ['weight_booking_enabled', T('Weight Booking', 'ຈອງຕາມນ້ຳໜັກ')],
    ['allow_customer_cancellation', T('Allow Cancellation', 'ອະນຸຍາດຍົກເລີກ')],
  ];

  const fees = [
    ['pickup_fee', T('Pickup Fee', 'ຄ່າໄປຮັບ')],
    ['delivery_fee', T('Delivery Fee', 'ຄ່າຈັດສົ່ງ')],
    ['express_fee', T('Express Fee', 'ຄ່າດ່ວນ')],
    ['free_delivery_threshold', T('Free Delivery Over', 'ສົ່ງຟຣີເມື່ອຊື້ເກີນ')],
    ['tax_percentage', T('Tax %', 'ພາສີ %')],
    ['minimum_order', T('Minimum Order', 'ຈຳນວນຂັ້ນຕ່ຳ')],
    ['max_advance_booking_days', T('Max Advance Days', 'ຈອງລ່ວງໜ້າສູງສຸດ (ວັນ)')],
  ];

  const save = () => {
    adminService.saveBusinessSettings({ ...biz, tax_percentage: Number(biz.tax_percentage) || 0 });
    adminService.saveSystemSettings(sys);
    reload();
    toast.success(T('Settings saved', 'ບັນທຶກການຕັ້ງຄ່າແລ້ວ'));
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">{T('Settings', 'ຕັ້ງຄ່າ')}</h1>
        <button onClick={save} className="btn-primary px-6">{T('Save', 'ບັນທຶກ')}</button>
      </div>

      <Section title={T('Business Information', 'ຂໍ້ມູນທຸລະກິດ')}>
        <div className="grid sm:grid-cols-2 gap-3">
          {bizFields.map(([k, label]) => (
            <div key={k}>
              <label className="label">{label}</label>
              <input className="input" value={biz[k] || ''} onChange={(e) => setBiz({ ...biz, [k]: e.target.value })} />
            </div>
          ))}
        </div>
      </Section>

      <Section title={T('Fees & Rules', 'ຄ່າທຳນຽມ ແລະ ກົດ')}>
        <div className="grid sm:grid-cols-2 gap-3">
          {fees.map(([k, label]) => (
            <div key={k}>
              <label className="label">{label}</label>
              <input
                type="number"
                className="input"
                value={sys[k] ?? 0}
                onChange={(e) => setSys({ ...sys, [k]: Number(e.target.value) })}
              />
            </div>
          ))}
        </div>
      </Section>

      <Section title={T('Features', 'ຄຸນສົມບັດ')}>
        <div className="grid sm:grid-cols-2 gap-2">
          {toggles.map(([k, label]) => (
            <label key={k} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3 cursor-pointer">
              <span className="text-sm font-medium text-slate-700">{label}</span>
              <input
                type="checkbox"
                className="h-5 w-5 accent-brand-500"
                checked={!!sys[k]}
                onChange={(e) => setSys({ ...sys, [k]: e.target.checked })}
              />
            </label>
          ))}
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-card p-5">
      <h2 className="font-bold text-slate-800 mb-3">{title}</h2>
      {children}
    </div>
  );
}
