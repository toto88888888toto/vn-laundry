# VN Soukkaserm Phaluay Laundry — Booking & Management Web App
### ຮ້ານ ສະດວກຊັກ VN ສຸກກະເສີມພາລວຍ

A bilingual (English / Lao), mobile-first laundry booking and shop-management
web application.

- **Customer side** — fast 4-step booking, guest & registered booking, self-service,
  full laundry service, ironing, pickup & delivery, live price calculation, order
  tracking, and order history.
- **Admin side** — dashboard, booking management, customers, pickup/delivery,
  services, prices, payments, reports (CSV export) and business settings.

---

## ✨ Runs immediately (no setup)

The frontend ships with a **local data mode** (`VITE_DATA_MODE=local`) that runs the
entire app in the browser using seed data + `localStorage`. You can book, track,
manage orders and edit prices with **no Supabase project required** — perfect for a
demo. Switch to Supabase for production (see below).

```bash
cd frontend
npm install
npm run dev
# open http://localhost:5173
```

**Admin demo login** (local mode) — go to `/admin/login`:

| Role        | Email                 | Password  |
|-------------|-----------------------|-----------|
| Super Admin | admin@vnlaundry.la    | admin123  |
| Staff       | staff@vnlaundry.la    | staff123  |
| Driver      | driver@vnlaundry.la   | driver123 |

---

## Requirements

- Node.js 18+ and npm
- (Production only) A [Supabase](https://supabase.com) project

## Tech stack

- **Frontend:** React + Vite, Tailwind CSS, React Router, i18next / react-i18next, Lucide React
- **Backend:** Node.js + Express (server-side price verification, booking numbers, admin API)
- **Database / Auth:** Supabase (PostgreSQL + Auth + Row Level Security)

## Folder structure

```
.
├── frontend/                 # React + Vite app
│   ├── src/
│   │   ├── components/        # common / customer / admin reusable components
│   │   ├── pages/            # customer + admin pages
│   │   ├── layouts/          # CustomerLayout, AdminLayout
│   │   ├── context/          # Settings, Booking, Auth, AdminAuth, Toast
│   │   ├── hooks/            # useLocale, usePrice
│   │   ├── services/         # dataService, adminService, supabase, localStore, seedData
│   │   ├── utils/            # pricing engine, formatting, booking number
│   │   ├── locales/          # en.json, lo.json  (all UI strings)
│   │   └── config/           # business defaults
│   └── .env.example
├── backend/                  # Express API
│   ├── src/
│   │   ├── config/           # supabase (service-role) client
│   │   ├── routes/           # bookings, admin, catalogue
│   │   ├── controllers/      # request handlers
│   │   ├── services/         # bookingService (price verify + create)
│   │   ├── middleware/       # auth (role-based)
│   │   └── utils/            # authoritative pricing engine
│   └── .env.example
├── supabase/
│   ├── migrations/           # 0001_init.sql, 0002_rls.sql
│   └── seed.sql              # demo catalogue & settings
└── README.md
```

## Environment variables

**frontend/.env**
```
VITE_DATA_MODE=local          # "local" (default) or "supabase"
VITE_API_URL=http://localhost:4000
VITE_SUPABASE_URL=...         # only for supabase mode
VITE_SUPABASE_ANON_KEY=...    # anon key is safe in the browser (RLS-protected)
```

**backend/.env**
```
PORT=4000
CORS_ORIGIN=http://localhost:5173
SUPABASE_URL=...
SUPABASE_SERVICE_ROLE_KEY=... # SECRET — server only, never in the frontend
SUPABASE_ANON_KEY=...
```

> ⚠ The Supabase **service-role key** bypasses Row Level Security. It must live
> only in `backend/.env` and never be exposed to the browser.

## How to run

### 1. Frontend (local mode — works alone)
```bash
cd frontend
npm install
npm run dev
```

### 2. Backend (needed for Supabase mode)
```bash
cd backend
cp .env.example .env     # fill in Supabase keys
npm install
npm run dev
```

## Supabase setup (production)

1. Create a Supabase project.
2. In the SQL editor, run the migrations **in order**:
   - `supabase/migrations/0001_init.sql`
   - `supabase/migrations/0002_rls.sql`
3. Run `supabase/seed.sql` to load the demo catalogue & settings.
4. Create your admin user in **Authentication**, then grant a role:
   ```sql
   insert into user_roles (user_id, role)
   values ('<auth-user-uuid>', 'super_admin');
   ```
5. Put the project URL + keys into `frontend/.env` and `backend/.env`.
6. Set `VITE_DATA_MODE=supabase` in `frontend/.env`.

Booking numbers are generated atomically by the `next_booking_number()` SQL
function in the format `VN-YYYYMMDD-XXXX`.

## How to build

```bash
cd frontend
npm run build      # outputs frontend/dist
npm run preview    # preview the production build
```

## Deployment guidance

- **Frontend** → any static host (Vercel, Netlify, Cloudflare Pages). Set the
  `VITE_*` env vars in the host dashboard.
- **Backend** → any Node host (Render, Railway, Fly.io). Set the backend env vars,
  including the service-role key as a secret.
- **Database/Auth** → Supabase (managed).

## Key design decisions

- **Prices are never trusted from the client.** Both the frontend and backend share
  the same pricing engine; the backend recomputes the total from trusted DB values
  before saving (`backend/src/services/bookingService.js`).
- **Price snapshots.** Each booking stores a price breakdown and per-item name/price
  snapshots, so later admin price changes never alter existing bookings.
- **Bilingual everywhere.** UI strings live in `locales/en.json` + `lo.json`;
  DB content carries `_en` / `_lo` fields and the correct one is shown per language.
- **Nothing business-specific is hard-coded.** Business info, services, categories,
  items, prices, fees and feature toggles all come from settings/DB and are
  editable in the admin panel.

## Version 1 scope

English + Lao · guest & customer booking · self-service · full laundry · ironing ·
piece & weight quantity · detailed clothes selection · pickup & delivery · date &
time slots · live pricing · confirmation · booking numbers · order tracking ·
customer orders · admin dashboard · booking / customer / service / clothing / price
management · pickup & delivery · payments · reports · settings.

Architecture is prepared for future work (multiple branches, loyalty, online card
payments, SMS/WhatsApp OTP, driver GPS, QR labels, POS) without being implemented in v1.
