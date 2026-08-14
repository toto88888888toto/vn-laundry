import { createContext, useContext, useEffect, useState, useCallback } from 'react';

// Central booking draft. Persisted to localStorage so the selection survives
// language changes, going backward, and accidental refreshes.
const BookingContext = createContext(null);
const DRAFT_KEY = 'vn_booking_draft';

export const emptyDraft = {
  serviceType: null, // 'self_service' | 'laundry' | 'iron_only'
  serviceId: null,
  selfOption: null, // 'wash' | 'dry' | 'wash_dry'
  machineId: null,
  machineQty: 1,

  clothesMode: null, // 'quick' | 'detailed'
  quickMode: 'pieces', // 'pieces' | 'weight'
  quickPieces: 10,
  quickWeight: 5,
  quickCategories: {}, // { men: 0, women: 0, ... } optional
  items: {}, // { itemId: { qty, ironQty } }
  ironMode: 'no', // 'no' | 'all' | 'select'
  extras: [], // [extraId]
  notes: '',

  pickupMethod: 'shop', // 'shop' | 'pickup'
  returnMethod: 'shop', // 'shop' | 'delivery'
  pickupAddress: null,
  deliveryAddress: null,

  bookingDate: '',
  bookingTime: '',
  pickupDate: '',
  pickupTime: '',
  deliveryDate: '',
  deliveryTime: '',

  paymentMethod: 'pay_at_shop',
  promoCode: '',
  promo: null,
};

function loadDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (raw) return { ...emptyDraft, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...emptyDraft };
}

export function BookingProvider({ children }) {
  const [draft, setDraft] = useState(loadDraft);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  const setField = useCallback((field, value) => {
    setDraft((d) => ({ ...d, [field]: value }));
  }, []);

  const patch = useCallback((obj) => {
    setDraft((d) => ({ ...d, ...obj }));
  }, []);

  const setItem = useCallback((itemId, qty, ironQty) => {
    setDraft((d) => {
      const items = { ...d.items };
      if (qty <= 0) {
        delete items[itemId];
      } else {
        const prev = items[itemId] || { qty: 0, ironQty: 0 };
        items[itemId] = {
          qty,
          ironQty: ironQty != null ? Math.min(ironQty, qty) : Math.min(prev.ironQty, qty),
        };
      }
      return { ...d, items };
    });
  }, []);

  const reset = useCallback(() => {
    const fresh = { ...emptyDraft };
    setDraft(fresh);
    localStorage.setItem(DRAFT_KEY, JSON.stringify(fresh));
  }, []);

  // Book Again: copy service + items + options, but require a new schedule.
  const copyFrom = useCallback((booking) => {
    const items = {};
    (booking.items || []).forEach((it) => {
      items[it.clothing_item_id] = { qty: it.quantity, ironQty: it.iron_quantity };
    });
    setDraft({
      ...emptyDraft,
      serviceType: booking.service_type,
      serviceId: booking.service_id,
      selfOption: booking.self_option,
      machineId: booking.machine_id,
      clothesMode: booking.clothes_mode,
      quickMode: booking.quick_mode || 'pieces',
      quickPieces: booking.estimated_pieces || 10,
      items,
      ironMode: booking.iron_mode || 'no',
      extras: booking.extras || [],
      pickupMethod: booking.pickup_method,
      returnMethod: booking.return_method,
    });
  }, []);

  return (
    <BookingContext.Provider value={{ draft, setDraft, setField, patch, setItem, reset, copyFrom }}>
      {children}
    </BookingContext.Provider>
  );
}

export const useBooking = () => useContext(BookingContext);
