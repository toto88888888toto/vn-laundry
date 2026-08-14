import { supabaseAdmin } from '../config/supabase.js';
import { createBooking } from '../services/bookingService.js';

// Basic server-side validation for a booking draft.
function validateDraft(draft, customer) {
  if (!draft?.serviceType) return 'Service is required';
  if (!customer?.name) return 'Name is required';
  if (!customer?.phone) return 'Phone is required';
  if (!draft.bookingDate) return 'Date is required';
  if (!draft.bookingTime) return 'Time is required';
  if (draft.pickupMethod === 'pickup' && !draft.pickupAddress?.phone) return 'Pickup address is required';
  if (draft.returnMethod === 'delivery' && !draft.deliveryAddress?.phone) return 'Delivery address is required';
  return null;
}

export async function postBooking(req, res, next) {
  try {
    const { draft, customer } = req.body;
    const err = validateDraft(draft, customer);
    if (err) return res.status(400).json({ error: err });
    const booking = await createBooking({ draft, customer });
    res.status(201).json(booking);
  } catch (e) {
    next(e);
  }
}

export async function trackBooking(req, res, next) {
  try {
    const { number, phone } = req.query;
    if (!number) return res.status(400).json({ error: 'Booking number required' });
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*, booking_items(*), order_status_history(*)')
      .ilike('booking_number', number)
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Not found' });
    if (phone && data.customer_phone.replace(/\s/g, '') !== phone.replace(/\s/g, '')) {
      return res.status(404).json({ error: 'Not found' });
    }
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function getBooking(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*, booking_items(*), order_status_history(*)')
      .eq('id', req.params.id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: 'Not found' });
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function listBookings(req, res, next) {
  try {
    const { phone, customerId } = req.query;
    let q = supabaseAdmin.from('bookings').select('*').order('created_at', { ascending: false });
    if (customerId) q = q.eq('customer_id', customerId);
    else if (phone) q = q.eq('customer_phone', phone);
    const { data, error } = await q;
    if (error) throw error;
    res.json(data || []);
  } catch (e) {
    next(e);
  }
}

export async function cancelBooking(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .update({ order_status: 'cancelled' })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    await supabaseAdmin.from('order_status_history').insert({
      booking_id: req.params.id,
      status: 'cancelled',
      note: req.body?.reason || '',
    });
    res.json(data);
  } catch (e) {
    next(e);
  }
}
