// Reusable pricing engine. The SAME logic is used on the backend to verify
// the total before saving a booking — never trust a client-computed price.
//
// Input: a booking draft + catalogue (items, machines, extras, settings).
// Output: a full breakdown { laundry, drying, ironing, extras, express,
//         pickupFee, deliveryFee, subtotal, discount, tax, total, count }.

import { QUICK_RATES } from '../services/seedData.js';

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function calculatePrice(draft, catalogue) {
  const {
    serviceType, // 'self_service' | 'laundry' | 'iron_only'
    selfOption, // 'wash' | 'dry' | 'wash_dry'
    machineId,
    machineQty = 1,
    clothesMode, // 'quick' | 'detailed'
    quickMode, // 'pieces' | 'weight'
    quickPieces = 0,
    quickWeight = 0,
    items = {}, // { itemId: { qty, ironQty } }
    ironMode, // 'no' | 'all' | 'select'
    extras = [], // [extraId]
    pickupMethod, // 'shop' | 'pickup'
    returnMethod, // 'shop' | 'delivery'
    promo = null,
  } = draft;

  const {
    clothingItems = [],
    machines = [],
    extraServices = [],
    settings = {},
  } = catalogue;

  const currency = settings.currency || 'LAK';
  let laundry = 0;
  let drying = 0;
  let ironing = 0;
  let count = 0;

  if (serviceType === 'self_service') {
    const machine = machines.find((m) => m.id === machineId);
    if (machine) {
      const qty = Math.max(1, num(machineQty));
      count = qty;
      const wash = num(machine.wash_price);
      const dry = num(machine.dry_price);
      if (selfOption === 'wash') laundry = wash * qty;
      else if (selfOption === 'dry') drying = dry * qty;
      else {
        laundry = wash * qty;
        drying = dry * qty;
      }
    }
  } else {
    // laundry service or iron-only
    if (clothesMode === 'detailed') {
      for (const [itemId, sel] of Object.entries(items)) {
        const it = clothingItems.find((c) => c.id === itemId);
        if (!it) continue;
        const qty = num(sel.qty);
        if (qty <= 0) continue;
        count += qty;
        if (serviceType === 'iron_only') {
          ironing += num(it.iron_price) * qty;
        } else {
          laundry += num(it.wash_price) * qty;
          // ironing based on ironMode
          let ironQ = 0;
          if (ironMode === 'all') ironQ = qty;
          else if (ironMode === 'select') ironQ = Math.min(num(sel.ironQty), qty);
          ironing += num(it.iron_price) * ironQ;
        }
      }
    } else {
      // quick booking
      if (quickMode === 'weight') {
        const kg = num(quickWeight);
        count = kg;
        if (serviceType === 'iron_only') {
          ironing = QUICK_RATES.iron_per_piece * kg; // rough
        } else {
          laundry = QUICK_RATES.per_kg * kg;
          if (ironMode === 'all') ironing = QUICK_RATES.iron_per_piece * kg;
        }
      } else {
        const pcs = num(quickPieces);
        count = pcs;
        if (serviceType === 'iron_only') {
          ironing = QUICK_RATES.iron_per_piece * pcs;
        } else {
          laundry = QUICK_RATES.per_piece * pcs;
          if (ironMode === 'all') ironing = QUICK_RATES.iron_per_piece * pcs;
        }
      }
    }
  }

  // extras
  let extrasTotal = 0;
  let express = 0;
  for (const exId of extras) {
    const ex = extraServices.find((e) => e.id === exId);
    if (!ex) continue;
    if (ex.key === 'express') express += num(ex.price);
    else extrasTotal += num(ex.price);
  }

  const subtotalBeforeFees = laundry + drying + ironing + extrasTotal + express;

  // pickup / delivery fees
  const pickupFee = pickupMethod === 'pickup' ? num(settings.pickup_fee) : 0;
  let deliveryFee = returnMethod === 'delivery' ? num(settings.delivery_fee) : 0;
  const freeThreshold = num(settings.free_delivery_threshold);
  if (deliveryFee > 0 && freeThreshold > 0 && subtotalBeforeFees >= freeThreshold) {
    deliveryFee = 0;
  }

  const subtotal = subtotalBeforeFees + pickupFee + deliveryFee;

  // discount
  let discount = 0;
  if (promo && promo.active) {
    const eligible = subtotalBeforeFees >= num(promo.min_order);
    if (eligible) {
      if (promo.discount_type === 'percentage') {
        discount = (subtotalBeforeFees * num(promo.value)) / 100;
        if (promo.max_discount) discount = Math.min(discount, num(promo.max_discount));
      } else {
        discount = num(promo.value);
      }
    }
  }
  discount = Math.min(discount, subtotal);

  // tax
  const taxPct = num(settings.tax_percentage);
  const taxable = subtotal - discount;
  const tax = taxPct > 0 ? Math.round((taxable * taxPct) / 100) : 0;

  const total = Math.max(0, Math.round(taxable + tax));

  return {
    currency,
    count,
    laundry: Math.round(laundry),
    drying: Math.round(drying),
    ironing: Math.round(ironing),
    extras: Math.round(extrasTotal),
    express: Math.round(express),
    pickupFee: Math.round(pickupFee),
    deliveryFee: Math.round(deliveryFee),
    subtotal: Math.round(subtotal),
    discount: Math.round(discount),
    tax: Math.round(tax),
    total,
  };
}
