import { supabaseAdmin } from '../config/supabase.js';

export async function adminListBookings(req, res, next) {
  try {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    res.json(data || []);
  } catch (e) {
    next(e);
  }
}

export async function updateStatus(req, res, next) {
  try {
    const { status, note } = req.body;
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .update({ order_status: status })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    await supabaseAdmin.from('order_status_history').insert({
      booking_id: req.params.id,
      status,
      note: note || '',
      updated_by: req.user?.id || null,
    });
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function updatePayment(req, res, next) {
  try {
    const { payment_status } = req.body;
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .update({ payment_status })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (e) {
    next(e);
  }
}

export async function updateActuals(req, res, next) {
  try {
    const { actual_pieces, actual_weight } = req.body;
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .update({ actual_pieces, actual_weight })
      .eq('id', req.params.id)
      .select()
      .single();
    if (error) throw error;
    res.json(data);
  } catch (e) {
    next(e);
  }
}
