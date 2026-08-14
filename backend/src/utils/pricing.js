// Authoritative pricing engine (server side). Mirrors the frontend engine.
// The backend ALWAYS recomputes the total from trusted DB catalogue values
// before saving a booking — the client's price is never trusted.

const DEFAULT_QUICK_RATES = { per_piece: 6000, per_kg: 15000, iron_per_piece: 3000 };

function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function calculatePrice(draft, catalogue) {
  const {
    serviceType,
    selfOption,
    machineId,
    machineQty = 1,
    clothesMode,
    quickMode,
    quickPieces = 0,
    quickWeight = 0,
    items = {},
    ironMode,
    extras = [],
    pickupMethod,
    returnMethod,
    promo = null,
  } = draft;

  const {
    clothingItems = [],
    machines = [],
    extraServices = [],
    settings = {},
    quickRates = DEFAULT_QUICK_RATES,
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
  } else if (clothesMode === 'detailed') {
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
      if (serviceType === 'iron_only') ironing = quickRates.iron_per_piece * kg;
      else {
        laundry = quickRates.per_kg * kg;
        if (ironMode === 'all') ironing = quickRates.iron_per_piece * kg;
      }
    } else {
      const pcs = num(quickPieces);
      count = pcs;
      if (serviceType === 'iron_only') ironing = quickRates.iron_per_piece * pcs;
      else {
        laundry = quickRates.per_piece * pcs;
        if (ironMode === 'all') ironing = quickRates.iron_per_piece * pcs;
      }
    }
  }

  let extrasTotal = 0;
  let express = 0;
  for (const exId of extras) {
    const ex = extraServices.find((e) => e.id === exId);
    if (!ex) continue;
    if (ex.key === 'express') express += num(ex.price);
    else extrasTotal += num(ex.price);
  }

  const subtotalBeforeFees = laundry + drying + ironing + extrasTotal + express;

  const pickupFee = pickupMethod === 'pickup' ? num(settings.pickup_fee) : 0;
  let deliveryFee = returnMethod === 'delivery' ? num(settings.delivery_fee) : 0;
  const freeThreshold = num(settings.free_delivery_threshold);
  if (deliveryFee > 0 && freeThreshold > 0 && subtotalBeforeFees >= freeThreshold) deliveryFee = 0;

  const subtotal = subtotalBeforeFees + pickupFee + deliveryFee;

  let discount = 0;
  if (promo && promo.active && subtotalBeforeFees >= num(promo.min_order)) {
    if (promo.discount_type === 'percentage') {
      discount = (subtotalBeforeFees * num(promo.value)) / 100;
      if (promo.max_discount) discount = Math.min(discount, num(promo.max_discount));
    } else {
      discount = num(promo.value);
    }
  }
  discount = Math.min(discount, subtotal);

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
