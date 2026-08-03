-- =============================================================================
-- Sprint Venue — Backend Database Schema (PostgreSQL / Supabase)
-- =============================================================================
-- This schema powers both the Flutter venue-management dashboard and the
-- customer-facing booking website. Every table includes `created_at` and
-- `updated_at` for audit trails. Row-Level Security (RLS) is enabled on all
-- tables — see separate migration for policies.
-- =============================================================================

-- 0. Extensions --------------------------------------------------------------
create extension if not exists "pgcrypto";
create extension if not exists "uuid-ossp";

-- 1. Venue (the physical location) -------------------------------------------
create table if not exists public.venues (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  location      text,
  logo_url      text,
  open_hour     int not null default 6,   -- 6 AM
  close_hour    int not null default 23,  -- 11 PM
  currency      text not null default 'INR',
  timezone      text not null default 'Asia/Kolkata',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- 2. Sports (enum-like lookup) -----------------------------------------------
create table if not exists public.sports (
  id            uuid primary key default gen_random_uuid(),
  name          text not null unique,               -- 'football', 'badminton', etc.
  label         text not null,                       -- 'Football', 'Badminton'
  color_hex     text,                                -- e.g. '#4CAF50'
  created_at    timestamptz not null default now()
);

-- 3. Courts (belongs to a venue, plays one sport) ----------------------------
create table if not exists public.courts (
  id            uuid primary key default gen_random_uuid(),
  venue_id      uuid not null references public.venues(id) on delete cascade,
  name          text not null,                       -- 'Court 1', 'Court 2'
  sport_id      uuid not null references public.sports(id),
  surface       text,                                -- 'Artificial grass', 'Synthetic'
  base_price    numeric(10,2) not null default 700,  -- non-peak base price
  is_active     boolean not null default true,
  sort_order    int not null default 0,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique(venue_id, name)
);

-- 4. Players / Customers -----------------------------------------------------
create table if not exists public.players (
  id            uuid primary key default gen_random_uuid(),
  venue_id      uuid not null references public.venues(id) on delete cascade,
  name          text not null,
  phone         text not null,
  email         text,
  segment       text not null default 'new'          -- 'champion', 'regular', 'at_risk', 'new', 'lost'
    check (segment in ('champion','regular','at_risk','new','lost')),
  total_visits  int not null default 0,
  total_spend   numeric(12,2) not null default 0,
  reliability   numeric(5,2) not null default 100,  -- 0-100
  last_visit    timestamptz,
  favorite_court_id uuid references public.courts(id),
  favorite_sport_id uuid references public.sports(id),
  note          text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_players_venue on public.players(venue_id);
create index if not exists idx_players_phone on public.players(phone);

-- 5. Booking slots (the atomic time-unit for a court) ------------------------
create type slot_status as enum ('available', 'confirmed', 'pending', 'blocked', 'platform');

create table if not exists public.booking_slots (
  id            uuid primary key default gen_random_uuid(),
  court_id      uuid not null references public.courts(id) on delete cascade,
  booking_date  date not null,
  hour          int not null,                        -- 24h format, e.g. 18 = 6pm
  status        slot_status not null default 'available',
  price         numeric(10,2) not null,
  player_id     uuid references public.players(id),
  player_name   text,                                -- denormalised for quick display
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique(court_id, booking_date, hour)
);

create index if not exists idx_slots_date_court on public.booking_slots(booking_date, court_id);
create index if not exists idx_slots_court_date_hour on public.booking_slots(court_id, booking_date, hour);
create index if not exists idx_slots_status on public.booking_slots(status);
create index if not exists idx_slots_player on public.booking_slots(player_id);

-- 6. Bookings (group of slots for a single reservation) ----------------------
create type booking_source as enum ('offline', 'playo', 'hudle', 'khelomore', 'website', 'other');

create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  venue_id      uuid not null references public.venues(id) on delete cascade,
  player_id     uuid references public.players(id),
  player_name   text not null,
  player_phone  text,
  email         text,                                -- for website booking confirmations
  court_id      uuid not null references public.courts(id),
  booking_date  date not null,
  slot_hour     int not null,
  price         numeric(10,2) not null,
  is_paid       boolean not null default false,
  payment_method text,                               -- 'UPI', 'Cash', 'Card', 'Net Banking'
  source        booking_source not null default 'offline',
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index if not exists idx_bookings_venue on public.bookings(venue_id);
create index if not exists idx_bookings_player on public.bookings(player_id);
create index if not exists idx_bookings_date on public.bookings(booking_date);
create index if not exists idx_bookings_email on public.bookings(email);

-- 7. Transactions (financial ledger) -----------------------------------------
create table if not exists public.transactions (
  id                 uuid primary key default gen_random_uuid(),
  booking_id         uuid references public.bookings(id) on delete set null,
  venue_id           uuid not null references public.venues(id) on delete cascade,
  player_id          uuid references public.players(id),
  player_name        text not null,
  court_name         text not null,
  amount             numeric(12,2) not null,
  payment_method     text,                           -- 'UPI', 'Cash', 'Card', 'Net Banking'
  is_paid            boolean not null default true,
  source             booking_source,
  transaction_date   timestamptz not null default now(),
  created_at         timestamptz not null default now()
);

create index if not exists idx_tx_venue on public.transactions(venue_id);
create index if not exists idx_tx_player on public.transactions(player_id);
create index if not exists idx_tx_date on public.transactions(transaction_date);

-- 8. Revenue aggregations (pre-computed for dashboard charts) ----------------
create table if not exists public.revenue_records (
  id            uuid primary key default gen_random_uuid(),
  venue_id      uuid not null references public.venues(id) on delete cascade,
  record_date   date not null,
  revenue       numeric(12,2) not null default 0,
  bookings      int not null default 0,
  utilisation   numeric(5,2) not null default 0,    -- 0-1
  unique(venue_id, record_date)
);

create index if not exists idx_rev_venue_date on public.revenue_records(venue_id, record_date);

-- 9. Pricing suggestions (AI-generated) --------------------------------------
create table if not exists public.pricing_suggestions (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  court_id        uuid not null references public.courts(id),
  time_range      text not null,                     -- e.g. 'Sat 6–8 PM'
  current_price   numeric(10,2) not null,
  suggested_price numeric(10,2) not null,
  demand          numeric(4,3) not null,             -- 0-1
  is_applied      boolean not null default false,
  created_at      timestamptz not null default now()
);

-- 10. Pricing rules (bulk/manual) -------------------------------------------
create type rule_type as enum ('fixed', 'percentage', 'multiplier');

create table if not exists public.pricing_rules (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  rule_text       text not null,                     -- human-readable description
  days_target     text not null default 'weekdays',  -- 'weekdays','weekends','everyday','saturday','sunday'
  time_start      int,                               -- hour 24h
  time_end        int,
  rule_type       rule_type not null default 'fixed',
  adjustment      numeric(10,2) not null default 0,  -- for 'fixed': rupees; for 'percentage': -20 means -20%; for 'multiplier': 1.4 means 1.4x
  is_active       boolean not null default true,
  created_at      timestamptz not null default now()
);

-- 11. Weather pricing rules --------------------------------------------------
create table if not exists public.weather_pricing_rules (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  rule_type       text not null,                     -- 'rain_outdoor_discount','heat_outdoor_discount','rain_indoor_premium'
  is_enabled      boolean not null default true,
  adjustment_pct  numeric(5,2) not null,             -- -20, -30, +10 (percentage)
  created_at      timestamptz not null default now()
);

-- 12. FAQ (for customer-facing website) --------------------------------------
create table if not exists public.faqs (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  question        text not null,
  answer          text not null,
  category        text,                              -- 'booking','pricing','cancellation','facilities'
  sort_order      int not null default 0,
  is_published    boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 13. Contact messages (customer questions from website) --------------------
create table if not exists public.contact_messages (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  name            text not null,
  email           text not null,
  phone           text,
  subject         text,
  message         text not null,
  is_read         boolean not null default false,
  created_at      timestamptz not null default now()
);

-- 14. Repair & maintenance reminders -----------------------------------------
create table if not exists public.repair_reminders (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  task            text not null,
  court_id        uuid references public.courts(id),
  court_name      text,
  urgency         text not null default 'normal' check (urgency in ('urgent','normal','low')),
  is_done         boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 15. Daily operations checklist ---------------------------------------------
create table if not exists public.daily_tasks (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  task_name       text not null,
  task_date       date not null default current_date,
  is_done         boolean not null default false,
  category        text not null default 'ops' check (category in ('ops','staff','inventory')),
  assignee        text,                              -- staff member assigned
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 16. Monthly bills / payroll ------------------------------------------------
create table if not exists public.bills (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  bill_name       text not null,
  amount          numeric(12,2) default 0,
  is_paid         boolean not null default false,
  due_date        date,
  bill_month      date not null default current_date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 17. Staff shifts -----------------------------------------------------------
create table if not exists public.staff_shifts (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  staff_name      text not null,
  role            text,
  shift_date      date not null default current_date,
  is_present      boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 18. Inventory items --------------------------------------------------------
create table if not exists public.inventory_items (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  item_name       text not null,
  quantity        int not null default 0,
  is_verified     boolean not null default false,
  last_checked    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- 19. Platform webhook log (for Playo, Hudle, KheloMore integrations) --------
create table if not exists public.platform_webhooks (
  id              uuid primary key default gen_random_uuid(),
  venue_id        uuid not null references public.venues(id) on delete cascade,
  platform        text not null,                     -- 'playo', 'hudle', 'khelomore'
  payload         jsonb,
  processed       boolean not null default false,
  error           text,
  created_at      timestamptz not null default now()
);

-- =============================================================================
-- Auto-update `updated_at` trigger function
-- =============================================================================
create or replace function public.update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare
  t text;
begin
  for t in
    select table_name from information_schema.columns
    where column_name = 'updated_at' and table_schema = 'public'
  loop
    execute format(
      'create trigger trg_%s_updated_at before update on public.%I
       for each row execute function public.update_updated_at()',
      t, t
    );
  end loop;
end;
$$;
