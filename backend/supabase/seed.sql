-- =============================================================================
-- Sprint Venue — Seed Data
-- =============================================================================
-- Mirrors the existing Flutter mock data so the frontend works immediately
-- after connecting to Supabase. Booking slots use a deterministic hash so
-- every seed run produces the same assignments.
-- =============================================================================

-- 0. Venue -------------------------------------------------------------------
insert into public.venues (id, name, location, open_hour, close_hour)
values
  ('00000000-0000-0000-0000-000000000001', 'Greenfield Sports Arena', 'Kharadi, Pune', 6, 23)
on conflict (id) do nothing;

-- 1. Sports ------------------------------------------------------------------
insert into public.sports (id, name, label, color_hex) values
  ('s1000000-0000-0000-0000-000000000001', 'football',    'Football',    '#4CAF50'),
  ('s1000000-0000-0000-0000-000000000002', 'badminton',   'Badminton',   '#7E57C2'),
  ('s1000000-0000-0000-0000-000000000003', 'cricket',     'Cricket (Box)','#26C6DA'),
  ('s1000000-0000-0000-0000-000000000004', 'tennis',      'Tennis',      '#FFEE58'),
  ('s1000000-0000-0000-0000-000000000005', 'pickleball',  'Pickleball',  '#FF7043'),
  ('s1000000-0000-0000-0000-000000000006', 'basketball',  'Basketball',  '#FF8F00')
on conflict (name) do nothing;

-- 2. Courts ------------------------------------------------------------------
insert into public.courts (id, venue_id, name, sport_id, surface, base_price, sort_order) values
  ('c0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Court 1', 's1000000-0000-0000-0000-000000000001', 'Artificial grass', 1400, 1),
  ('c0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Court 2', 's1000000-0000-0000-0000-000000000002', 'Synthetic',       700, 2),
  ('c0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Court 3', 's1000000-0000-0000-0000-000000000002', 'Synthetic',       700, 3),
  ('c0000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Court 4', 's1000000-0000-0000-0000-000000000003', 'Artificial turf', 1200, 4),
  ('c0000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Court 5', 's1000000-0000-0000-0000-000000000005', 'Acrylic',         750, 5)
on conflict (id) do nothing;

-- 3. Players -----------------------------------------------------------------
insert into public.players (id, venue_id, name, phone, segment, total_visits, total_spend, reliability, last_visit, favorite_court_id, favorite_sport_id, note) values
  ('p0000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Rohan Mehta',   '+91 98200 11223', 'champion', 47, 68400, 94, now() - interval '1 day',  'c0000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000001', 'VIP regular, always books Court 1, prefers 6 PM slot.'),
  ('p0000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Aisha Khan',    '+91 99870 44556', 'regular',  12,  9800, 71, now() - interval '5 days', 'c0000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000002', null),
  ('p0000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Vikram Rao',    '+91 90210 77889', 'champion', 63, 91200, 97, now() - interval '6 hours','c0000000-0000-0000-0000-000000000004', 's1000000-0000-0000-0000-000000000003', 'Books group of 12 every Saturday morning.'),
  ('p0000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Priya Nair',    '+91 98765 12340', 'at_risk',   8,  6200, 55, now() - interval '34 days','c0000000-0000-0000-0000-000000000005', 's1000000-0000-0000-0000-000000000005', null),
  ('p0000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Sameer Joshi',  '+91 91234 56780', 'new',       2,  1400, 75, now() - interval '3 days', 'c0000000-0000-0000-0000-000000000003', 's1000000-0000-0000-0000-000000000002', null),
  ('p0000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Ananya Iyer',   '+91 90000 11122', 'lost',      6,  4500, 60, now() - interval '71 days','c0000000-0000-0000-0000-000000000005', 's1000000-0000-0000-0000-000000000004', null),
  ('p0000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Kabir Singh',   '+91 99887 65432', 'regular',  15, 14300, 82, now() - interval '2 days', 'c0000000-0000-0000-0000-000000000001', 's1000000-0000-0000-0000-000000000001', null),
  ('p0000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'Neha Kulkarni', '+91 90123 45678', 'at_risk',   5,  3900, 48, now() - interval '40 days','c0000000-0000-0000-0000-000000000002', 's1000000-0000-0000-0000-000000000002', null)
on conflict (id) do nothing;

-- 4. Booking slots (generate for today — deterministic) ---------------------
-- Uses a seeded hash based on (court_index * 100 + hour) so every seed run
-- produces the same slot assignments and player name selections.

do $$
declare
  v_names        text[] := array['Rohan Mehta','Aisha Khan','Vikram Rao','Priya Nair','Sameer Joshi','Ananya Iyer','Kabir Singh','Neha Kulkarni','Arjun Patel','Divya Menon'];
  v_court record;
  v_hour int;
  v_seed double precision;
  v_roll double precision;
  v_name_idx int;
  v_player_name text;
  v_status slot_status;
  v_is_peak boolean;
  v_base_price numeric(10,2);
  v_final_price numeric(10,2);
  v_player_id uuid;
  v_venue_id uuid := '00000000-0000-0000-0000-000000000001';
  v_today date := current_date;
begin
  for v_court in
    select id, sport_id, row_number() over (order by id) - 1 as idx
    from public.courts where venue_id = v_venue_id
  loop
    for v_hour in 6..22 loop
      -- Deterministic seed: court_index * 1000 + hour → ensures unique, stable values
      v_seed := v_court.idx * 1000.0 + v_hour;
      -- Simple LCG: (seed * 1103515245 + 12345) % 2^31, normalized to 0-1
      v_roll := ((v_seed * 1103515245.0 + 12345.0) / 2147483648.0)
                - floor((v_seed * 1103515245.0 + 12345.0) / 2147483648.0);

      if v_roll < 0.45 then
        v_status := 'confirmed';
        v_name_idx := 1 + (v_court.idx * 10 + v_hour) % array_length(v_names, 1);
        v_player_name := v_names[v_name_idx];
      elsif v_roll < 0.55 then
        v_status := 'pending';
        v_name_idx := 1 + (v_court.idx * 7 + v_hour * 3) % array_length(v_names, 1);
        v_player_name := v_names[v_name_idx];
      elsif v_roll < 0.60 then
        v_status := 'blocked';
        v_player_name := null;
      elsif v_roll < 0.70 then
        v_status := 'platform';
        v_name_idx := 1 + (v_court.idx * 13 + v_hour * 5) % array_length(v_names, 1);
        v_player_name := v_names[v_name_idx];
      else
        v_status := 'available';
        v_player_name := null;
      end if;

      v_is_peak := (v_hour >= 17 and v_hour <= 21) or (v_hour >= 6 and v_hour <= 9);
      v_base_price := case when v_court.sport_id = 's1000000-0000-0000-0000-000000000001' then 1400 else 700 end;
      v_final_price := case when v_is_peak then v_base_price * 1.4 else v_base_price end;

      -- Find player_id if name matches existing player
      v_player_id := null;
      if v_player_name is not null then
        select id into v_player_id from public.players
        where name = v_player_name and venue_id = v_venue_id limit 1;
      end if;

      insert into public.booking_slots (court_id, booking_date, hour, status, price, player_id, player_name)
      values (v_court.id, v_today, v_hour, v_status, v_final_price, v_player_id, v_player_name)
      on conflict (court_id, booking_date, hour) do nothing;
    end loop;
  end loop;
end;
$$;

-- 5. Transactions ------------------------------------------------------------
insert into public.transactions (id, venue_id, player_name, court_name, amount, payment_method, is_paid, source, transaction_date) values
  ('tx000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Rohan Mehta',   'Court 1 — Football',   1400, 'UPI',   true,  'offline',   now()),
  ('tx000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Aisha Khan',    'Court 2 — Badminton', 700,  'Card',  false, 'playo',     now()),
  ('tx000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Vikram Rao',    'Court 4 — Cricket',   1680, 'UPI',   true,  'hudle',     now()),
  ('tx000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Priya Nair',    'Court 5 — Pickleball', 750, 'Cash',  true,  'offline',   now()),
  ('tx000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Sameer Joshi',  'Court 3 — Badminton', 700,  'UPI',   false, 'khelomore', now()),
  ('tx000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'Arjun Patel',   'Court 1 — Football',   1400, 'UPI',   true,  'offline',   now() - interval '1 day'),
  ('tx000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', 'Divya Menon',   'Court 2 — Badminton', 700,  'Card',  true,  'playo',     now() - interval '1 day')
on conflict (id) do nothing;

-- 6. Revenue records (last 7 days) -------------------------------------------
insert into public.revenue_records (id, venue_id, record_date, revenue, bookings, utilisation) values
  ('rv000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', current_date - interval '6 days', 18400, 22, 0.52),
  ('rv000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', current_date - interval '5 days', 15200, 19, 0.44),
  ('rv000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', current_date - interval '4 days', 21800, 27, 0.61),
  ('rv000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', current_date - interval '3 days', 19600, 24, 0.55),
  ('rv000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', current_date - interval '2 days', 27300, 31, 0.74),
  ('rv000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', current_date - interval '1 days', 38900, 42, 0.91),
  ('rv000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001', current_date,                       10000, 12, 0.40)
on conflict (id) do nothing;

-- 7. Pricing suggestions -----------------------------------------------------
insert into public.pricing_suggestions (id, venue_id, court_id, time_range, current_price, suggested_price, demand, is_applied) values
  ('ps000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Sat 6–8 PM',       1400, 1900, 0.94, false),
  ('ps000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000004', 'Sun 7–9 AM',       1200, 1500, 0.81, false),
  ('ps000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000002', 'Weekdays 2–4 PM',   700,  500, 0.22, false),
  ('ps000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000005', 'Fri 7–9 PM',        750,  950, 0.77, false),
  ('ps000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000003', 'Weekdays 11 AM–1 PM', 650, 450, 0.18, false)
on conflict (id) do nothing;

-- 8. FAQs for customer website -----------------------------------------------
insert into public.faqs (id, venue_id, question, answer, category, sort_order) values
  ('faq00000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001',
   'How do I book a turf?',
   'You can book a turf by selecting your desired date, court, and time slot on this website. Once you confirm, you will receive a booking confirmation. For same-day bookings, call us directly.',
   'booking', 1),
  ('faq00000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001',
   'What is the cancellation policy?',
   'Cancellations made 24 hours in advance are fully refundable. Cancellations within 24 hours will be charged 50% of the booking amount. No-shows are non-refundable.',
   'cancellation', 2),
  ('faq00000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001',
   'What payment methods do you accept?',
   'We accept UPI, Credit/Debit Cards, Net Banking, and Cash payments at the venue. Online payments are processed securely.',
   'pricing', 3),
  ('faq00000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001',
   'Do you provide equipment?',
   'Yes, we provide basic equipment including balls, racquets, and bats. However, we recommend bringing your own gear for the best experience.',
   'facilities', 4),
  ('faq00000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001',
   'What are your operating hours?',
   'We are open from 6:00 AM to 11:00 PM every day. Early morning and late evening slots are available.',
   'facilities', 5),
  ('faq00000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001',
   'Can I host events or tournaments?',
   'Absolutely! Contact us for bulk booking and event pricing. We offer special rates for tournaments, corporate events, and birthday parties.',
   'booking', 6),
  ('faq00000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000001',
   'Is there parking available?',
   'Yes, free parking is available for all customers. We have space for up to 30 cars and 50 two-wheelers.',
   'facilities', 7),
  ('faq00000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001',
   'What happens if it rains?',
   'Outdoor courts may be closed during heavy rain for safety. You will receive a full refund or can reschedule. Indoor courts remain operational.',
   'cancellation', 8)
on conflict (id) do nothing;

-- 9. Default bills -----------------------------------------------------------
insert into public.bills (id, venue_id, bill_name, amount, is_paid, bill_month) values
  ('bl000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Electricity utility bill',         18500, true,  current_date),
  ('bl000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001', 'Water supply connection bill',      3200, true,  current_date),
  ('bl000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000001', 'Staff salaries payroll',            45000, false, current_date),
  ('bl000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'Turf cleaning & maintenance service',8000, false, current_date),
  ('bl000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', 'Internet & dashboard booking software',1500, true, current_date)
on conflict (id) do nothing;
