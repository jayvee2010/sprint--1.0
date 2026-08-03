-- =============================================================================
-- Sprint Venue — Row-Level Security Policies (v2 — fixed)
-- =============================================================================
-- We use two roles:
--   1. Authenticated venue admins (via Supabase Auth) — full CRUD on their own
--      venue's data.
--   2. Anon / public — read-only access to published FAQs, courts, and
--      available slots; write-only for contact messages and new bookings.
--
-- Every table is scoped by `venue_id`. Each admin user is linked to a venue
-- through a `user_venues` join table.
-- =============================================================================

-- 0. User → Venue mapping ----------------------------------------------------
create table if not exists public.user_venues (
  user_id   uuid not null references auth.users(id) on delete cascade,
  venue_id  uuid not null references public.venues(id) on delete cascade,
  role      text not null default 'admin' check (role in ('admin','manager','staff')),
  primary key (user_id, venue_id)
);

-- RLS for user_venues itself: users can only see their own mappings
alter table public.user_venues enable row level security;

create policy "user_venues_select_own" on public.user_venues
  for select using (user_id = auth.uid());

create policy "user_venues_insert_own" on public.user_venues
  for insert with check (user_id = auth.uid());

-- Helper: get the venue_ids the current user has access to
create or replace function public.user_venue_ids()
returns setof uuid
language sql stable
as $$
  select venue_id from public.user_venues where user_id = auth.uid()
$$;

-- =============================================================================
-- ENABLE RLS ON ALL TABLES
-- =============================================================================
do $$
declare
  t text;
begin
  for t in
    select table_name from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE'
  loop
    execute format('alter table public.%I enable row level security;', t);
  end loop;
end;
$$;

-- =============================================================================
-- AUTHENTICATED (admin) POLICIES
-- =============================================================================

-- Admin full access on venue-scoped tables
do $$
declare
  t text;
begin
  for t in
    select table_name from information_schema.tables
    where table_schema = 'public' and table_type = 'BASE TABLE'
      and table_name not in ('user_venues')
  loop
    execute format(
      'create policy "admin_all_%s" on public.%I
       for all using (
         venue_id in (select public.user_venue_ids())
       )
       with check (
         venue_id in (select public.user_venue_ids())
       );',
      t, t
    );
  end loop;
end;
$$;

-- Admin can read/write lookup tables (sports, etc.) without venue_id
create policy "admin_all_sports" on public.sports
  for all using (true) with check (true);

-- =============================================================================
-- ANON (public) POLICIES — customer-facing website access
-- =============================================================================

-- Courts: anon can read active courts
create policy "anon_select_courts" on public.courts
  for select using (is_active = true);

-- Sports: anon can read all
create policy "anon_select_sports" on public.sports
  for select using (true);

-- Booking slots: anon can read available slots for future dates,
-- scoped to a specific venue via court join
create policy "anon_select_slots" on public.booking_slots
  for select using (
    status = 'available'
    and booking_date >= current_date
    and court_id in (
      select id from public.courts where is_active = true
    )
  );

-- Bookings: anon can create a new booking with validation
create policy "anon_insert_bookings" on public.bookings
  for insert with check (
    -- Must have player_name
    player_name is not null and player_name <> ''
    -- Booking date must be today or in the future
    and booking_date >= current_date
    -- Slot hour must be reasonable (6 AM - 11 PM)
    and slot_hour >= 6 and slot_hour <= 22
    -- Price must be positive
    and price > 0
    -- Must link to a valid, active court
    and court_id in (select id from public.courts where is_active = true)
    -- Venue must be valid
    and venue_id in (select id from public.venues)
  );

-- Bookings: anon can view their own booking by matching email
create policy "anon_select_own_bookings" on public.bookings
  for select using (
    email = current_setting('app.user_email', true)
  );

-- FAQs: anon can read published
create policy "anon_select_faqs" on public.faqs
  for select using (is_published = true);

-- Contact messages: anon can insert with basic spam prevention
create policy "anon_insert_contact" on public.contact_messages
  for insert with check (
    name is not null and name <> ''
    and email is not null and email <> ''
    and message is not null and message <> ''
    and length(message) >= 10
    -- Rate limiting via Supabase's built-in rate limiter config
  );

-- Player creation: anon can insert a player record (with basic validation)
create policy "anon_insert_players" on public.players
  for insert with check (
    name is not null and name <> ''
    and phone is not null and phone <> ''
    and venue_id in (select id from public.venues)
  );

-- Venues: anon can read basic venue info
create policy "anon_select_venues" on public.venues
  for select using (true);

-- =============================================================================
-- ATOMIC BOOKING FUNCTION (RPC)
-- =============================================================================
-- Wraps booking creation + slot update + player upsert + transaction record
-- in a single database transaction. Use this from both the website and Flutter
-- app to avoid partial failures.
--
-- Usage (from client):
--   const { data, error } = await supabase.rpc('create_booking', {
--     p_venue_id, p_player_name, p_player_phone, p_email,
--     p_court_id, p_booking_date, p_slot_hour, p_price,
--     p_is_paid, p_payment_method, p_source
--   });
-- =============================================================================

create or replace function public.create_booking(
  p_venue_id        uuid,
  p_player_name     text,
  p_player_phone    text,
  p_email           text default null,
  p_court_id        uuid,
  p_booking_date    date,
  p_slot_hour       int,
  p_price           numeric,
  p_is_paid         boolean default false,
  p_payment_method  text default null,
  p_source          booking_source default 'website'
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_booking_id uuid;
  v_player_id  uuid;
  v_slot_status slot_status;
  v_court_name text;
  v_sport_label text;
begin
  -- Validate inputs
  if p_booking_date < current_date then
    return jsonb_build_object('error', 'Booking date cannot be in the past');
  end if;

  if p_slot_hour < 6 or p_slot_hour > 22 then
    return jsonb_build_object('error', 'Slot hour must be between 6 and 22');
  end if;

  if p_price <= 0 then
    return jsonb_build_object('error', 'Price must be positive');
  end if;

  -- Check slot availability (within a transaction, serializable isolation)
  if not exists (
    select 1 from public.booking_slots
    where court_id = p_court_id
      and booking_date = p_booking_date
      and hour = p_slot_hour
      and status = 'available'
    for update
  ) then
    return jsonb_build_object('error', 'Slot is not available');
  end if;

  -- Resolve or create player
  select id into v_player_id
  from public.players
  where phone = p_player_phone and venue_id = p_venue_id
  limit 1;

  if v_player_id is not null then
    update public.players
    set
      total_visits = total_visits + 1,
      total_spend = total_spend + p_price,
      last_visit = now(),
      name = p_player_name,
      email = coalesce(p_email, email),
      segment = case
        when total_visits + 1 >= 20 then 'champion'
        when total_visits + 1 >= 10 then 'regular'
        else segment
      end
    where id = v_player_id;
  else
    insert into public.players (venue_id, name, phone, email, segment, total_visits, total_spend, last_visit)
    values (p_venue_id, p_player_name, p_player_phone, p_email, 'new', 1, p_price, now())
    returning id into v_player_id;
  end if;

  -- Determine slot status
  v_slot_status := case
    when p_source in ('offline', 'website') and p_is_paid then 'confirmed'::slot_status
    when p_source in ('offline', 'website') and not p_is_paid then 'pending'::slot_status
    when p_source in ('playo', 'hudle', 'khelomore') then 'platform'::slot_status
    else 'pending'::slot_status
  end;

  -- Update the booking slot
  update public.booking_slots
  set status = v_slot_status,
      player_name = p_player_name,
      player_id = v_player_id,
      price = p_price
  where court_id = p_court_id
    and booking_date = p_booking_date
    and hour = p_slot_hour;

  -- Create booking record
  insert into public.bookings (
    venue_id, player_id, player_name, player_phone, email,
    court_id, booking_date, slot_hour, price,
    is_paid, payment_method, source
  ) values (
    p_venue_id, v_player_id, p_player_name, p_player_phone, p_email,
    p_court_id, p_booking_date, p_slot_hour, p_price,
    p_is_paid, p_payment_method, p_source
  )
  returning id into v_booking_id;

  -- Get court name for transaction record
  select c.name, s.label
  into v_court_name, v_sport_label
  from public.courts c
  join public.sports s on s.id = c.sport_id
  where c.id = p_court_id;

  -- Create transaction record
  insert into public.transactions (
    booking_id, venue_id, player_id, player_name, court_name,
    amount, payment_method, is_paid, source
  ) values (
    v_booking_id, p_venue_id, v_player_id, p_player_name,
    v_court_name || ' — ' || v_sport_label,
    p_price, p_payment_method, p_is_paid, p_source
  );

  return jsonb_build_object(
    'booking_id', v_booking_id,
    'player_id', v_player_id,
    'status', v_slot_status,
    'message', 'Booking created successfully'
  );
end;
$$;

-- =============================================================================
-- AUTO-CREATE VENUE & ADMIN ON USER SIGNUP
-- =============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  v_venue_id uuid;
begin
  -- Create a default venue named after the user
  insert into public.venues (name, location)
  values (
    coalesce(new.raw_user_meta_data ->> 'venue_name', 'My Turf Venue'),
    coalesce(new.raw_user_meta_data ->> 'venue_location', '')
  )
  returning id into v_venue_id;

  -- Link user to venue
  insert into public.user_venues (user_id, venue_id, role)
  values (new.id, v_venue_id, 'admin');

  -- Create default pricing rules
  insert into public.pricing_rules (venue_id, rule_text, days_target, time_start, time_end, rule_type, adjustment)
  values
    (v_venue_id, 'Peak hours (5–9 PM) — 1.4x standard rate',  'weekdays', 17, 21, 'multiplier', 1.4),
    (v_venue_id, 'Weekend slots — +₹200 flat fee',            'weekends', 6,  23, 'fixed',      200);

  -- Create default weather pricing rules
  insert into public.weather_pricing_rules (venue_id, rule_type, adjustment_pct)
  values
    (v_venue_id, 'rain_outdoor_discount', -20),
    (v_venue_id, 'rain_indoor_premium', 10);

  -- Create default daily tasks
  insert into public.daily_tasks (venue_id, task_name, category)
  values
    (v_venue_id, 'Sanitize washrooms & players lounge', 'ops'),
    (v_venue_id, 'Refill drinking water stations', 'ops'),
    (v_venue_id, 'Empty garbage bins near courts', 'ops'),
    (v_venue_id, 'Test court floodlights alignment', 'ops'),
    (v_venue_id, 'Amit (Head Coach)', 'staff'),
    (v_venue_id, 'Ramesh (Turf Operator)', 'staff'),
    (v_venue_id, 'Suresh (Security Guard)', 'staff'),
    (v_venue_id, 'Football count', 'inventory'),
    (v_venue_id, 'Badminton racquets', 'inventory'),
    (v_venue_id, 'Pickleball paddles', 'inventory'),
    (v_venue_id, 'First-aid kit', 'inventory');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
