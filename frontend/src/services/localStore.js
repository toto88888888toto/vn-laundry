// localStorage-backed store for "local" data mode. Lets the whole app run and
// be demoed without any Supabase project. Catalogue comes from seedData; any
// admin edits and all bookings are persisted to localStorage so they survive
// refreshes on the same device.

import {
  SERVICES,
  MACHINES,
  CATEGORIES,
  CLOTHING_ITEMS,
  EXTRA_SERVICES,
  PROMO_CODES,
  OPERATING_HOURS,
  TIME_SLOTS,
  HOLIDAYS,
} from './seedData.js';
import { DEFAULT_BUSINESS_SETTINGS, DEFAULT_SYSTEM_SETTINGS } from '../config/business.js';

const KEY = 'vn_laundry_db_v3';

function seed() {
  return {
    business_settings: { ...DEFAULT_BUSINESS_SETTINGS },
    system_settings: { ...DEFAULT_SYSTEM_SETTINGS },
    services: SERVICES,
    machines: MACHINES,
    categories: CATEGORIES,
    clothing_items: CLOTHING_ITEMS,
    extra_services: EXTRA_SERVICES,
    promo_codes: PROMO_CODES,
    operating_hours: OPERATING_HOURS,
    time_slots: TIME_SLOTS,
    holidays: HOLIDAYS,
    bookings: [],
    seq: {}, // { 'YYYYMMDD': n }
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const fresh = seed();
      localStorage.setItem(KEY, JSON.stringify(fresh));
      return fresh;
    }
    const data = JSON.parse(raw);
    // merge in any newly-added seed collections
    return { ...seed(), ...data };
  } catch {
    return seed();
  }
}

function save(db) {
  localStorage.setItem(KEY, JSON.stringify(db));
}

export const localStore = {
  read: load,
  write: save,
  reset() {
    localStorage.removeItem(KEY);
    return load();
  },
  nextSeq(dateKey) {
    const db = load();
    db.seq[dateKey] = (db.seq[dateKey] || 0) + 1;
    save(db);
    return db.seq[dateKey];
  },
  addBooking(booking) {
    const db = load();
    db.bookings.unshift(booking);
    save(db);
    return booking;
  },
  updateBooking(id, patch) {
    const db = load();
    const idx = db.bookings.findIndex((b) => b.id === id);
    if (idx === -1) return null;
    db.bookings[idx] = { ...db.bookings[idx], ...patch };
    save(db);
    return db.bookings[idx];
  },
};
