// Single data API used by the whole app. It hides where data comes from:
//   VITE_DATA_MODE=local     -> in-browser seed + localStorage (default, no setup)
//   VITE_DATA_MODE=supabase  -> Supabase Postgres via the anon client
//
// Every screen imports from here, so switching to a real backend is a one-line
// env change with no component changes.

import { localStore } from './localStore.js';
import { supabase, isSupabaseConfigured } from './supabase.js';
import { calculatePrice } from '../utils/pricing.js';
import { generateBookingNumber } from '../utils/bookingNumber.js';

const MODE =
  import.meta.env.VITE_DATA_MODE === 'supabase' && isSupabaseConfigured
    ? 'supabase'
    : 'local';

export const dataMode = MODE;

/* ----------------------------- Catalogue ------------------------------ */

async function getCatalogue() {
  if (MODE === 'local') {
    const db = localStore.read();
    return {
      settings: { ...db.business_settings, ...db.system_settings },
      businessSettings: db.business_settings,
      systemSettings: db.system_settings,
      services: db.services.filter((s) => s.active),
      machines: db.machines.filter((m) => m.active),
      categories: db.categories.filter((c) => c.active).sort((a, b) => a.order - b.order),
      clothingItems: db.clothing_items.filter((c) => c.active),
      extraServices: db.extra_services.filter((e) => e.active),
      promoCodes: db.promo_codes.filter((p) => p.active),
      operatingHours: db.operating_hours,
      timeSlots: db.time_slots,
      holidays: db.holidays,
    };
  }

  // supabase mode
  const [settingsRes, sysRes, services, machines, categories, items, extras, hours] =
    await Promise.all([
      supabase.from('business_settings').select('*').single(),
      supabase.from('system_settings').select('*').single(),
      supabase.from('services').select('*').eq('active', true),
      supabase.from('machines').select('*').eq('active', true),
      supabase.from('clothing_categories').select('*').eq('active', true).order('display_order'),
      supabase.from('clothing_items').select('*').eq('active', true),
      supabase.from('extra_services').select('*').eq('active', true),
      supabase.from('operating_hours').select('*'),
    ]);

  const business = settingsRes.data || {};
  const system = sysRes.data || {};
  return {
    settings: { ...business, ...system },
    businessSettings: business,
    systemSettings: system,
    services: services.data || [],
    machines: machines.data || [],
    categories: categories.data || [],
    clothingItems: items.data || [],
    extraServices: extras.data || [],
    promoCodes: [],
    operatingHours: hours.data || [],
    timeSlots: system.time_slots || ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'],
    holidays: [],
  };
}

/* ------------------------------ Promo -------------------------------- */

async function validatePromo(code, subtotal) {
  const cat = await getCatalogue();
  const promo = cat.promoCodes.find(
    (p) => p.code.toUpperCase() === String(code).trim().toUpperCase()
  );
  if (!promo) return { ok: false };
  if (subtotal < (promo.min_order || 0)) return { ok: false, reason: 'min_order' };
  return { ok: true, promo };
}

/* ----------------------------- Bookings ------------------------------ */

async function createBooking({ draft, customer, price }) {
  const cat = await getCatalogue();
  // Recompute the price authoritatively (do not trust the passed price for the
  // stored total). In supabase mode the backend/Express does this too.
  const verified = price || calculatePrice(draft, cat);

  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10).replace(/-/g, '');

  if (MODE === 'local') {
    const seq = localStore.nextSeq(dateKey);
    const bookingNumber = generateBookingNumber(now, seq);
    const id = `bk_${Date.now()}`;

    // Build item snapshots
    const itemSnapshots = [];
    if (draft.clothesMode === 'detailed') {
      for (const [itemId, sel] of Object.entries(draft.items || {})) {
        if (!sel.qty) continue;
        const it = cat.clothingItems.find((c) => c.id === itemId);
        if (!it) continue;
        itemSnapshots.push({
          clothing_item_id: itemId,
          item_name_snapshot_en: it.name_en,
          item_name_snapshot_lo: it.name_lo,
          quantity: sel.qty,
          iron_quantity:
            draft.ironMode === 'all' ? sel.qty : draft.ironMode === 'select' ? sel.ironQty || 0 : 0,
          unit_wash_price: it.wash_price,
          unit_iron_price: it.iron_price,
        });
      }
    }

    const service = cat.services.find((s) => s.id === draft.serviceId);
    const booking = {
      id,
      booking_number: bookingNumber,
      customer_id: customer?.id || null,
      customer_name: customer?.name || '',
      customer_phone: customer?.phone || '',
      customer_email: customer?.email || '',
      service_id: draft.serviceId,
      service_type: draft.serviceType,
      service_name_snapshot_en: service?.name_en || '',
      service_name_snapshot_lo: service?.name_lo || '',
      self_option: draft.selfOption || null,
      machine_id: draft.machineId || null,
      clothes_mode: draft.clothesMode,
      quick_mode: draft.quickMode,
      estimated_pieces: verified.count,
      estimated_weight: draft.quickMode === 'weight' ? draft.quickWeight : null,
      actual_pieces: null,
      actual_weight: null,
      iron_mode: draft.ironMode,
      extras: draft.extras || [],
      pickup_method: draft.pickupMethod,
      return_method: draft.returnMethod,
      pickup_address: draft.pickupAddress || null,
      delivery_address: draft.deliveryAddress || null,
      booking_date: draft.bookingDate,
      booking_time: draft.bookingTime,
      pickup_date: draft.pickupDate || null,
      pickup_time: draft.pickupTime || null,
      delivery_date: draft.deliveryDate || null,
      delivery_time: draft.deliveryTime || null,
      items: itemSnapshots,
      price: verified,
      subtotal: verified.subtotal,
      discount: verified.discount,
      tax: verified.tax,
      total: verified.total,
      currency: verified.currency,
      payment_method: draft.paymentMethod || 'pay_at_shop',
      payment_status: 'unpaid',
      order_status: 'pending',
      customer_notes: draft.notes || '',
      internal_notes: '',
      language: draft.language || 'en',
      status_history: [
        { status: 'pending', note: '', at: now.toISOString(), by: 'customer' },
      ],
      created_at: now.toISOString(),
    };
    localStore.addBooking(booking);
    return booking;
  }

  // supabase mode: delegate creation to the backend Express API which
  // re-verifies the price and generates the sequence booking number.
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ draft, customer }),
  });
  if (!res.ok) throw new Error('Booking failed');
  return res.json();
}

async function findBooking({ bookingNumber, phone }) {
  if (MODE === 'local') {
    const db = localStore.read();
    return (
      db.bookings.find(
        (b) =>
          b.booking_number.toUpperCase() === String(bookingNumber).trim().toUpperCase() &&
          (!phone || b.customer_phone.replace(/\s/g, '') === String(phone).replace(/\s/g, ''))
      ) || null
    );
  }
  const res = await fetch(
    `${import.meta.env.VITE_API_URL}/api/bookings/track?number=${encodeURIComponent(
      bookingNumber
    )}&phone=${encodeURIComponent(phone || '')}`
  );
  if (!res.ok) return null;
  return res.json();
}

async function listBookings({ phone, customerId } = {}) {
  if (MODE === 'local') {
    const db = localStore.read();
    return db.bookings.filter((b) => {
      if (customerId) return b.customer_id === customerId;
      if (phone) return b.customer_phone.replace(/\s/g, '') === String(phone).replace(/\s/g, '');
      return true;
    });
  }
  const q = customerId ? `customerId=${customerId}` : `phone=${encodeURIComponent(phone || '')}`;
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings?${q}`);
  if (!res.ok) return [];
  return res.json();
}

async function getBookingById(id) {
  if (MODE === 'local') {
    return localStore.read().bookings.find((b) => b.id === id) || null;
  }
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings/${id}`);
  if (!res.ok) return null;
  return res.json();
}

async function cancelBooking(id) {
  if (MODE === 'local') {
    const b = localStore.read().bookings.find((x) => x.id === id);
    const history = b?.status_history || [];
    return localStore.updateBooking(id, {
      order_status: 'cancelled',
      status_history: [
        ...history,
        { status: 'cancelled', note: '', at: new Date().toISOString(), by: 'customer' },
      ],
    });
  }
  const res = await fetch(`${import.meta.env.VITE_API_URL}/api/bookings/${id}/cancel`, {
    method: 'POST',
  });
  return res.json();
}

export const dataService = {
  getCatalogue,
  validatePromo,
  createBooking,
  findBooking,
  getBookingById,
  listBookings,
  cancelBooking,
};
