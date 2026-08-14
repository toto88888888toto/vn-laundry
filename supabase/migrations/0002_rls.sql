-- =============================================================
-- Row Level Security policies
-- Catalogue/settings: public read, staff write.
-- Bookings: customers see their own; staff see all (via service role in API).
-- =============================================================

-- Enable RLS
alter table profiles              enable row level security;
alter table user_roles            enable row level security;
alter table addresses             enable row level security;
alter table business_settings     enable row level security;
alter table system_settings       enable row level security;
alter table services              enable row level security;
alter table machines              enable row level security;
alter table clothing_categories   enable row level security;
alter table clothing_items        enable row level security;
alter table extra_services        enable row level security;
alter table promo_codes           enable row level security;
alter table operating_hours       enable row level security;
alter table holidays              enable row level security;
alter table bookings              enable row level security;
alter table booking_items         enable row level security;
alter table payments              enable row level security;
alter table order_status_history  enable row level security;
alter table notifications         enable row level security;

-- ---- Public-readable catalogue & settings ----------------------------------
do $$
declare t text;
begin
  foreach t in array array[
    'business_settings','system_settings','services','machines',
    'clothing_categories','clothing_items','extra_services',
    'operating_hours','holidays'
  ] loop
    execute format('drop policy if exists "public read %1$s" on %1$s;', t);
    execute format('create policy "public read %1$s" on %1$s for select using (true);', t);
    execute format('drop policy if exists "staff write %1$s" on %1$s;', t);
    execute format('create policy "staff write %1$s" on %1$s for all using (is_staff()) with check (is_staff());', t);
  end loop;
end $$;

-- ---- Profiles --------------------------------------------------------------
drop policy if exists "own profile" on profiles;
create policy "own profile" on profiles
  for all using (id = auth.uid() or is_staff()) with check (id = auth.uid() or is_staff());

-- ---- User roles: only staff can read; nobody self-grants -------------------
drop policy if exists "staff read roles" on user_roles;
create policy "staff read roles" on user_roles for select using (is_staff());

-- ---- Addresses -------------------------------------------------------------
drop policy if exists "own addresses" on addresses;
create policy "own addresses" on addresses
  for all using (user_id = auth.uid() or is_staff()) with check (user_id = auth.uid());

-- ---- Bookings: owner or staff ---------------------------------------------
drop policy if exists "own or staff bookings" on bookings;
create policy "own or staff bookings" on bookings
  for select using (customer_id = auth.uid() or is_staff());

drop policy if exists "insert own booking" on bookings;
create policy "insert own booking" on bookings
  for insert with check (customer_id = auth.uid() or customer_id is null);

drop policy if exists "staff update bookings" on bookings;
create policy "staff update bookings" on bookings
  for update using (is_staff()) with check (is_staff());

-- ---- Booking items / status history: readable with parent booking ---------
drop policy if exists "items follow booking" on booking_items;
create policy "items follow booking" on booking_items
  for select using (
    exists (select 1 from bookings b where b.id = booking_id
            and (b.customer_id = auth.uid() or is_staff()))
  );

drop policy if exists "history follow booking" on order_status_history;
create policy "history follow booking" on order_status_history
  for select using (
    exists (select 1 from bookings b where b.id = booking_id
            and (b.customer_id = auth.uid() or is_staff()))
  );

-- ---- Payments: staff manage; customer reads own ---------------------------
drop policy if exists "payments read" on payments;
create policy "payments read" on payments
  for select using (
    exists (select 1 from bookings b where b.id = booking_id
            and (b.customer_id = auth.uid() or is_staff()))
  );
drop policy if exists "payments staff write" on payments;
create policy "payments staff write" on payments
  for all using (is_staff()) with check (is_staff());

-- ---- Promo codes: public read (to validate), staff write ------------------
drop policy if exists "promo read" on promo_codes;
create policy "promo read" on promo_codes for select using (active = true or is_staff());
drop policy if exists "promo staff write" on promo_codes;
create policy "promo staff write" on promo_codes for all using (is_staff()) with check (is_staff());

-- ---- Notifications: own or staff ------------------------------------------
drop policy if exists "own notifications" on notifications;
create policy "own notifications" on notifications
  for all using (user_id = auth.uid() or is_staff()) with check (user_id = auth.uid() or is_staff());

-- NOTE: The Express backend uses the service-role key, which bypasses RLS.
-- These policies protect direct Supabase access from the browser (anon key).
