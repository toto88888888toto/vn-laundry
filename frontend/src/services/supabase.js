import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Only the anon (public) key is used in the browser — it is safe to expose and
// is protected by Row Level Security. The service-role key must NEVER appear in
// frontend code; it lives only in the backend .env.
export const supabase =
  url && anonKey ? createClient(url, anonKey) : null;

export const isSupabaseConfigured = Boolean(supabase);
