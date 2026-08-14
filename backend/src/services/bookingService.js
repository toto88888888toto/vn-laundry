import { supabaseAdmin } from '../config/supabase.js';
import { calculatePrice } from '../utils/pricing.js';

// Load the trusted catalogue from the database (used for price verification).
export async function loadCatalogue() {
  const [biz, sys, items, machines, extras] = await Promise.all([
    supabaseAdmin.from('business_settings').select('*').single(),
    supabaseAdmin.from('system_settings').select('*').single(),
    supabaseAdmin.from('clothing_items').select('*'),
    supabaseAdmin.from('machines').select('*'),
    supabaseAdmin.from('extra_services').select('*'),
  ]);
  const settings = { ...(biz.data || {}), ...(sys.data || {}) };
  return {
    settings,
    clothingItems: items.data || [],
    machines: machines.data || [],
    extraServices: extras.data || [],
    quickRates: {
      per_piece: settings.quick_piece_rate || 6000,
      per_kg: settings.quick_kg_rate || 15000,
      iron_per_piece: settings.quick_iron_rate || 3000,
    },
  };
}

// Validate & apply a promo code from the DB.
async function resolvePromo(code, subtotalBeforeFees) {
  if (!code) return null;
  const { data } = await supabaseAdmin
    .from('promo_codes')
    .select('*')
    .ilike('code', code)
    .eq('active', true)
    .maybeSingle();
  if (!data) return null;
  if (subtotalBeforeFees < (data.min_order || 0)) return null;
  return {
    active: true,
    discount_type: data.discount_type,
    value: data.value,
    min_order: data.min_order,
    max_discount: data.max_discount,
    id: data.id,
  };
}

// Create a booking: re-verify price server-side, generate a unique number,
// and store the booking with item snapshots + initial status history.
export async function createBooking({ draft, customer }) {
  const catalogue = await loadCatalogue();

  // Resolve promo against trusted data
  const pre = calculatePrice({ ...draft, promo: null }, catalogue);
  const promo = await resolvePromo(draft.promoCode, pre.subtotal);
  const price = calculatePrice({ ...draft, promo }, catalogue);

  // Generate booking number via DB function (atomic per-day sequence).
  const { data: numberData, error: numErr } = await supabaseAdmin.rpc('next_booking_number');
  if (numErr) throw numErr;
  const bookingNumber = numberData;

  const service = draft.serviceId
    ? (await supabaseAdmin.from('services').select('*').eq('id', draft.serviceId).maybeSingle()).data
    : null;

  const { data: booking, error } = await supabaseAdmin
    .from('bookings')
    .insert({
      booking_number: bookingNumber,
      customer_id: customer?.id || null,
      customer_name: customer?.name || '',
      customer_phone: customer?.phone || '',
      customer_email: customer?.email || '',
      service_id: draft.serviceId || null,
      service_type: draft.serviceType,
      service_name_snapshot_en: service?.name_en || '',
      service_name_snapshot_lo: service?.name_lo || '',
      pricing_method: service?.pricing_method || null,
      booking_date: draft.bookingDate,
      booking_time: draft.bookingTime,
      estimated_pieces: price.count,
      estimated_weight: draft.quickMode === 'weight' ? draft.quickWeight : null,
      iron_mode: draft.ironMode,
      extras: draft.extras || [],
      pickup_method: draft.pickupMethod,
      return_method: draft.returnMethod,
      pickup_address: draft.pickupAddress || null,
      delivery_address: draft.deliveryAddress || null,
      pickup_date: draft.pickupDate || null,
      pickup_time: draft.pickupTime || null,
      delivery_date: draft.deliveryDate || null,
      delivery_time: draft.deliveryTime || null,
      subtotal: price.subtotal,
      iron_fee: price.ironing,
      extra_fee: price.extras + price.express,
      pickup_fee: price.pickupFee,
      delivery_fee: price.deliveryFee,
      discount: price.discount,
      tax: price.tax,
      total: price.total,
      currency: price.currency,
      price_breakdown: price,
      payment_method: draft.paymentMethod || 'pay_at_shop',
      payment_status: 'unpaid',
      order_status: 'pending',
      customer_notes: draft.notes || '',
      language: draft.language || 'en',
    })
    .select()
    .single();
  if (error) throw error;

  // Item snapshots
  if (draft.clothesMode === 'detailed' && draft.items) {
    const rows = [];
    for (const [itemId, sel] of Object.entries(draft.items)) {
      if (!sel.qty) continue;
      const it = catalogue.clothingItems.find((c) => c.id === itemId);
      if (!it) continue;
      rows.push({
        booking_id: booking.id,
        clothing_item_id: itemId,
        item_name_snapshot_en: it.name_en,
        item_name_snapshot_lo: it.name_lo,
        quantity: sel.qty,
        iron_quantity:
          draft.ironMode === 'all' ? sel.qty : draft.ironMode === 'select' ? sel.ironQty || 0 : 0,
        unit_wash_price: it.wash_price,
        unit_iron_price: it.iron_price,
        subtotal: it.wash_price * sel.qty,
      });
    }
    if (rows.length) await supabaseAdmin.from('booking_items').insert(rows);
  }

  // Initial status history
  await supabaseAdmin.from('order_status_history').insert({
    booking_id: booking.id,
    status: 'pending',
    note: '',
    updated_by: customer?.id || null,
  });

  return booking;
}
