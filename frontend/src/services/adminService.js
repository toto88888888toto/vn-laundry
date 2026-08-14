// Admin data operations. Local mode reads/writes the localStore; supabase mode
// would call the backend admin API (guarded by role-based auth + RLS).
import { localStore } from './localStore.js';
import { dataMode } from './dataService.js';

const API = import.meta.env.VITE_API_URL;

async function listBookings() {
  if (dataMode === 'local') return localStore.read().bookings;
  const res = await fetch(`${API}/api/admin/bookings`);
  return res.ok ? res.json() : [];
}

async function updateStatus(id, status, note = '') {
  if (dataMode === 'local') {
    const b = localStore.read().bookings.find((x) => x.id === id);
    const history = b?.status_history || [];
    return localStore.updateBooking(id, {
      order_status: status,
      status_history: [...history, { status, note, at: new Date().toISOString(), by: 'admin' }],
    });
  }
  const res = await fetch(`${API}/api/admin/bookings/${id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, note }),
  });
  return res.json();
}

async function updatePaymentStatus(id, payment_status) {
  if (dataMode === 'local') return localStore.updateBooking(id, { payment_status });
  const res = await fetch(`${API}/api/admin/bookings/${id}/payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ payment_status }),
  });
  return res.json();
}

async function updateActuals(id, { actual_pieces, actual_weight }) {
  if (dataMode === 'local') return localStore.updateBooking(id, { actual_pieces, actual_weight });
  const res = await fetch(`${API}/api/admin/bookings/${id}/actuals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ actual_pieces, actual_weight }),
  });
  return res.json();
}

/* ------------------------- Catalogue editing ------------------------- */

function readDb() {
  return localStore.read();
}

function saveBusinessSettings(patch) {
  const db = localStore.read();
  db.business_settings = { ...db.business_settings, ...patch };
  localStore.write(db);
  return db.business_settings;
}

function saveSystemSettings(patch) {
  const db = localStore.read();
  db.system_settings = { ...db.system_settings, ...patch };
  localStore.write(db);
  return db.system_settings;
}

function saveClothingItem(id, patch) {
  const db = localStore.read();
  const idx = db.clothing_items.findIndex((i) => i.id === id);
  if (idx >= 0) db.clothing_items[idx] = { ...db.clothing_items[idx], ...patch };
  localStore.write(db);
  return db.clothing_items[idx];
}

function saveService(id, patch) {
  const db = localStore.read();
  const idx = db.services.findIndex((s) => s.id === id);
  if (idx >= 0) db.services[idx] = { ...db.services[idx], ...patch };
  localStore.write(db);
  return db.services[idx];
}

function saveMachine(id, patch) {
  const db = localStore.read();
  const idx = db.machines.findIndex((m) => m.id === id);
  if (idx >= 0) db.machines[idx] = { ...db.machines[idx], ...patch };
  localStore.write(db);
  return db.machines[idx];
}

function saveExtra(id, patch) {
  const db = localStore.read();
  const idx = db.extra_services.findIndex((e) => e.id === id);
  if (idx >= 0) db.extra_services[idx] = { ...db.extra_services[idx], ...patch };
  localStore.write(db);
  return db.extra_services[idx];
}

export const adminService = {
  listBookings,
  updateStatus,
  updatePaymentStatus,
  updateActuals,
  readDb,
  saveBusinessSettings,
  saveSystemSettings,
  saveClothingItem,
  saveService,
  saveMachine,
  saveExtra,
};
