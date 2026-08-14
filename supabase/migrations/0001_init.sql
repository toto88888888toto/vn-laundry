-- =============================================================
-- VN Soukkaserm Phaluay Laundry — initial schema
-- PostgreSQL / Supabase
-- =============================================================

create extension if not exists "pgcrypto";

-- ---------- Profiles & roles -------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  email text,
  language text default 'lo',
  created_at timestamptz default now()
);

create table if not exists user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','manager','staff','driver')),
  created_at timestamptz default now(),
  unique (user_id, role)
);

create table if not exists addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  label text,                 -- home / office / other
  name text, phone text,
  province text, district text, village text, street text,
  maps text, notes text,
  created_at timestamptz default now()
);

-- ---------- Business / system settings --------------------------------------
create table if not exists business_settings (
  id int primary key default 1,
  business_name_en text, business_name_lo text,
  slogan_en text, slogan_lo text,
  logo_url text, phone text, email text,
  address_en text, address_lo text,
  facebook_url text, whatsapp_number text, google_maps_url text,
  currency text default 'LAK',
  timezone text default 'Asia/Vientiane',
  default_language text default 'lo',
  tax_percentage numeric default 0,
  receipt_footer_en text, receipt_footer_lo text,
  constraint single_row check (id = 1)
);

create table if not exists system_settings (
  id int primary key default 1,
  guest_booking_enabled boolean default true,
  account_required boolean default false,
  pickup_enabled boolean default true,
  delivery_enabled boolean default true,
  self_service_enabled boolean default true,
  ironing_enabled boolean default true,
  express_enabled boolean default true,
  piece_booking_enabled boolean default true,
  weight_booking_enabled boolean default true,
  minimum_order numeric default 0,
  max_advance_booking_days int default 30,
  allow_customer_cancellation boolean default true,
  cancellation_deadline_hours int default 6,
  pickup_fee numeric default 20000,
  delivery_fee numeric default 20000,
  express_fee numeric default 30000,
  free_delivery_threshold numeric default 300000,
  quick_piece_rate numeric default 6000,
  quick_kg_rate numeric default 15000,
  quick_iron_rate numeric default 3000,
  time_slots jsonb default '["09:00","10:00","11:00","13:00","14:00","15:00","16:00","17:00"]',
  constraint single_row_sys check (id = 1)
);

-- ---------- Catalogue --------------------------------------------------------
create table if not exists services (
  id text primary key,
  type text not null,               -- self_service | laundry | iron_only
  name_en text, name_lo text,
  desc_en text, desc_lo text,
  pricing_method text,              -- per_piece | per_kg | per_machine | fixed
  price numeric default 0,
  duration int,                     -- minutes
  active boolean default true
);

create table if not exists machines (
  id text primary key,
  name_en text, name_lo text,
  wash_price numeric default 0,
  dry_price numeric default 0,
  max_weight numeric,
  duration int,
  active boolean default true
);

create table if not exists clothing_categories (
  id text primary key,
  name_en text, name_lo text,
  icon text,
  display_order int default 0,
  active boolean default true
);

create table if not exists clothing_items (
  id text primary key,
  category_id text references clothing_categories(id) on delete cascade,
  name_en text, name_lo text,
  image text,
  wash_price numeric default 0,
  dry_price numeric default 0,
  iron_price numeric default 0,
  display_order int default 0,
  active boolean default true
);

create table if not exists extra_services (
  id text primary key,
  key text,
  name_en text, name_lo text,
  price numeric default 0,
  pricing_method text default 'fixed',
  active boolean default true
);

create table if not exists promo_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  discount_type text check (discount_type in ('percentage','fixed')),
  value numeric not null,
  min_order numeric default 0,
  max_discount numeric,
  start_date date, end_date date,
  usage_limit int, customer_usage_limit int,
  used int default 0,
  active boolean default true
);

-- ---------- Operating hours / holidays --------------------------------------
create table if not exists operating_hours (
  id uuid primary key default gen_random_uuid(),
  day int not null check (day between 0 and 6),
  is_open boolean default true,
  open_time text, close_time text
);

create table if not exists holidays (
  id uuid primary key default gen_random_uuid(),
  name text,
  start_date date, end_date date,
  note text
);

-- ---------- Bookings ---------------------------------------------------------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  booking_number text unique not null,
  customer_id uuid references auth.users(id) on delete set null,
  customer_name text, customer_phone text, customer_email text,
  service_id text references services(id),
  service_type text,
  service_name_snapshot_en text, service_name_snapshot_lo text,
  pricing_method text,
  booking_date date, booking_time text,
  estimated_pieces numeric, actual_pieces numeric,
  estimated_weight numeric, actual_weight numeric,
  iron_mode text,
  extras jsonb default '[]',
  pickup_method text, return_method text,
  pickup_address jsonb, delivery_address jsonb,
  pickup_date date, pickup_time text,
  delivery_date date, delivery_time text,
  subtotal numeric, iron_fee numeric, extra_fee numeric,
  pickup_fee numeric, delivery_fee numeric,
  discount numeric, tax numeric, total numeric,
  currency text default 'LAK',
  price_breakdown jsonb,
  payment_method text, payment_status text default 'unpaid',
  order_status text default 'pending',
  customer_notes text, internal_notes text,
  language text default 'lo',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_bookings_customer on bookings(customer_id);
create index if not exists idx_bookings_phone on bookings(customer_phone);
create index if not exists idx_bookings_status on bookings(order_status);
create index if not exists idx_bookings_date on bookings(booking_date);

create table if not exists booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  clothing_item_id text,
  category_snapshot text,
  item_name_snapshot_en text, item_name_snapshot_lo text,
  quantity int default 0,
  iron_quantity int default 0,
  unit_wash_price numeric, unit_dry_price numeric, unit_iron_price numeric,
  subtotal numeric,
  created_at timestamptz default now()
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  payment_method text,
  amount numeric,
  currency text default 'LAK',
  status text default 'pending',
  reference text,
  slip_url text,
  approved_by uuid references auth.users(id),
  approved_at timestamptz,
  created_at timestamptz default now()
);

create table if not exists order_status_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  status text not null,
  note text,
  updated_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists drivers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text, phone text, active boolean default true
);

create table if not exists driver_assignments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  driver_id uuid references drivers(id),
  type text check (type in ('pickup','delivery')),
  status text default 'assigned',
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  booking_id uuid references bookings(id) on delete cascade,
  title_en text, title_lo text,
  body_en text, body_lo text,
  read boolean default false,
  audience text default 'customer',  -- customer | admin
  created_at timestamptz default now()
);

create table if not exists activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  action text,
  entity_type text, entity_id text,
  old_value jsonb, new_value jsonb,
  created_at timestamptz default now()
);

-- ---------- Booking number generator ----------------------------------------
-- Atomic per-day sequence -> VN-YYYYMMDD-XXXX
create table if not exists booking_counters (
  day date primary key,
  seq int not null default 0
);

create or replace function next_booking_number()
returns text
language plpgsql
as $$
declare
  today date := (now() at time zone 'Asia/Vientiane')::date;
  n int;
begin
  insert into booking_counters(day, seq) values (today, 1)
  on conflict (day) do update set seq = booking_counters.seq + 1
  returning seq into n;
  return 'VN-' || to_char(today, 'YYYYMMDD') || '-' || lpad(n::text, 4, '0');
end;
$$;

-- ---------- updated_at trigger ----------------------------------------------
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists trg_bookings_updated on bookings;
create trigger trg_bookings_updated before update on bookings
  for each row execute function set_updated_at();

-- ---------- Helper: is current user an admin/staff --------------------------
create or replace function is_staff()
returns boolean language sql stable as $$
  select exists (
    select 1 from user_roles
    where user_id = auth.uid()
      and role in ('super_admin','manager','staff','driver')
  );
$$;
