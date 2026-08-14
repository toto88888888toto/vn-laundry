// Booking number format: VN-YYYYMMDD-XXXX
// The authoritative sequence is generated on the backend (a DB sequence per
// day) to guarantee uniqueness. This client helper is used by local/demo mode.

export function generateBookingNumber(dateStr, seq) {
  const d = dateStr ? new Date(dateStr) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const n = String(seq).padStart(4, '0');
  return `VN-${y}${m}${day}-${n}`;
}
