# Sprint Venue — Backend Architecture

A production-ready backend for **Greenfield Sports Arena**, a turf/venue management platform. This backend powers both:

1. **The Flutter venue-management dashboard** (existing frontend in `lib/`)
2. **The customer-facing booking website** (in `website/`)

## Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Customers                          │
│  ┌──────────────────┐    ┌──────────────────────┐   │
│  │  Booking Website  │    │  WhatsApp / Social   │   │
│  │  (HTML + Supabase)│    │  (future channel)    │   │
│  └────────┬─────────┘    └──────────┬───────────┘   │
└───────────┼──────────────────────────┼───────────────┘
            │                          │
            ▼                          ▼
┌─────────────────────────────────────────────────────┐
│                Supabase (Backend-as-a-Service)       │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │PostgreSQL│  │  Auth    │  │  Row-Level Sec.  │   │
│  │(Database)│  │(Supabase)│  │  (RLS Policies)  │   │
│  └──────────┘  └──────────┘  └──────────────────┘   │
│                                                      │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐   │
│  │ Storage  │  │ Realtime │  │  Auto-generated   │   │
│  │(Images)  │  │(Live    )│  │  REST API         │   │
│  └──────────┘  └──────────┘  └──────────────────┘   │
└──────────────┬──────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────┐
│              Flutter Dashboard (Admin)                │
│                                                      │
│  ┌──────────────────┐    ┌──────────────────────┐   │
│  │  supabase_flutter │    │  MockData (fallback) │   │
│  │  (real backend)   │    │  (local dev)         │   │
│  └──────────────────┘    └──────────────────────┘   │
└─────────────────────────────────────────────────────┘
```

## Directory Structure

```
backend/
├── README.md                          # ← You are here
├── supabase/
│   ├── config.toml                    # Supabase project config
│   ├── migrations/
│   │   ├── 00001_initial_schema.sql   # All 18 database tables
│   │   └── 00002_rls_policies.sql     # RLS + auth integration
│   └── seed.sql                       # Demo data matching mock data

website/
├── index.html                         # Customer-facing booking site
│                                       # (Book turfs + FAQ + Contact)

lib/
├── data/
│   ├── mock_data.dart                 # Existing mock data (unchanged)
│   └── supabase_service.dart          # NEW: Flutter → Supabase adapter
```

## Database Schema (18 Tables)

| # | Table | Purpose | Public Access |
|---|-------|---------|--------------|
| 1 | `venues` | Venue profile & settings | Read-only |
| 2 | `sports` | Sport types lookup | Read-only |
| 3 | `courts` | Courts belonging to a venue | Read-only |
| 4 | `players` | Customer profiles & history | Anon: insert only |
| 5 | `booking_slots` | Atomic time-unit per court | Anon: see available |
| 6 | `bookings` | Customer reservations | Anon: insert + own view |
| 7 | `transactions` | Financial ledger | Admin only |
| 8 | `revenue_records` | Pre-computed daily revenue | Admin only |
| 9 | `pricing_suggestions` | AI demand-based pricing | Admin only |
| 10 | `pricing_rules` | Bulk pricing rules | Admin only |
| 11 | `weather_pricing_rules` | Weather-based auto-pricing | Admin only |
| 12 | `faqs` | Public FAQ Q&A | Read-only |
| 13 | `contact_messages` | Customer questions | Anon: insert |
| 14 | `repair_reminders` | Maintenance tasks | Admin only |
| 15 | `daily_tasks` | Operations checklists | Admin only |
| 16 | `bills` | Monthly overhead tracking | Admin only |
| 17 | `staff_shifts` | Staff attendance | Admin only |
| 18 | `inventory_items` | Equipment tracking | Admin only |
| — | `user_venues` | User → Venue role mapping | Auth only |

## Customer-Facing Website Features

The website (`website/index.html`) provides:

### 🏟️ Book a Turf
- Browse all courts with sport icons, surface info, and pricing
- Select date, court, and time slot
- See real-time estimated pricing (peak vs off-peak)
- Fill in name, phone, email
- Confirm booking → instantly written to Supabase
- Player profile auto-created/updated

### ❓ FAQs
- Accordion-style Q&A fetched from the database
- Venue operators can add/edit FAQs through Supabase dashboard
- Categories: Booking, Pricing, Cancellation, Facilities

### 💬 Ask a Question (Contact)
- Full contact form (name, email, phone, subject, message)
- Submissions stored in `contact_messages` table
- Venue operators see inquiries in the Manage tab (CRM)

## Setup Instructions

### 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a project
2. Note your **Project URL** and **anon key** from Settings → API

### 2. Configure CORS (required for the customer website)

In your Supabase dashboard:
1. Go to **Settings → API**
2. Under **CORS**, add the URL where your website will be served:
   - `http://localhost:5500` (local development with Live Server)
   - `http://localhost:5173` (local with `npx serve`)
   - `https://yourdomain.com` (production)
3. Click **Save**

Without this, the customer website will get CORS errors when trying to book turfs or submit contact forms.

### 2. Run Migrations

Open the Supabase SQL Editor and run in order:

```sql
-- 1. Create all tables
-- Copy contents of: backend/supabase/migrations/00001_initial_schema.sql

-- 2. Enable RLS and create policies
-- Copy contents of: backend/supabase/migrations/00002_rls_policies.sql

-- 3. Seed demo data
-- Copy contents of: backend/supabase/seed.sql
```

Or from the Supabase CLI:

```bash
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

### 3. Configure Authentication

1. Go to **Authentication → Providers** and enable:
   - **Email/Password** (enable "Confirm email" if desired)
   - Optionally: Google, Phone (SMS)

2. The signup trigger (`on_auth_user_created`) automatically:
   - Creates a venue
   - Links the user as admin
   - Seeds default pricing rules and daily tasks

### 4. Connect the Website

Edit `website/index.html` and replace the placeholder values at the top:

```javascript
const SUPABASE_URL = 'https://YOUR_PROJECT.supabase.co';
const SUPABASE_ANON_KEY = 'YOUR_ANON_KEY';
```

Then serve it:

```bash
# Option 1: Just open in browser (CORS may need Supabase config)
open website/index.html

# Option 2: Local server
npx serve website/
```

### 5. Connect the Flutter App

1. Add `supabase_flutter` to `pubspec.yaml`:
```yaml
dependencies:
  supabase_flutter: ^2.5.0
```

2. Initialize in `main.dart`:
```dart
import 'package:supabase_flutter/supabase_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await Supabase.initialize(
    url: 'https://YOUR_PROJECT.supabase.co',
    anonKey: 'YOUR_ANON_KEY',
  );
  runApp(const SprintVenueApp());
}
```

3. Replace `MockData.X` with `SupabaseService.X` (see `lib/data/supabase_service.dart`).

## API Endpoints (Auto-generated by Supabase)

Supabase auto-generates REST APIs from your database schema. Here are the key endpoints:

### Public (no auth required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/rest/v1/courts` | List active courts (with sport info) |
| `GET` | `/rest/v1/booking_slots` | Available slots (`status=eq.available`) |
| `POST` | `/rest/v1/bookings` | Create a new booking |
| `GET` | `/rest/v1/faqs` | Published FAQs |
| `POST` | `/rest/v1/contact_messages` | Submit a question |
| `POST` | `/rest/v1/players` | Create a player profile |

### Admin (requires auth token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/rest/v1/bookings` | All bookings (filtered by venue) |
| `PUT` | `/rest/v1/bookings?id=eq.{id}` | Update a booking |
| `DELETE` | `/rest/v1/bookings?id=eq.{id}` | Cancel a booking |
| `GET` | `/rest/v1/players` | All players |
| `GET` | `/rest/v1/transactions` | Transaction ledger |
| `GET` | `/rest/v1/revenue_records` | Revenue aggregations |
| `POST` | `/rest/v1/pricing_suggestions` | Add pricing suggestions |
| `POST` | `/rest/v1/pricing_rules` | Create bulk pricing rules |
| CRUD | `/rest/v1/repair_reminders` | Repair maintenance |
| CRUD | `/rest/v1/daily_tasks` | Operations checklists |
| CRUD | `/rest/v1/bills` | Monthly bills |
| CRUD | `/rest/v1/staff_shifts` | Staff shifts |
| CRUD | `/rest/v1/inventory_items` | Equipment inventory |
| `PUT` | `/rest/v1/contact_messages` | Mark messages as read |

See the [Supabase REST API docs](https://supabase.com/docs/reference/javascript/select) for query parameters
(filtering with `eq`, `order`, `limit`, etc. — all available via URL query params).

## Security

- **Row-Level Security (RLS)** is enabled on every table
- Admin users can only access data for their own venue
- Anonymous users can only:
  - View published FAQs
  - View available booking slots
  - Create bookings and player profiles
  - Submit contact messages
- Auth is handled by Supabase's built-in JWT authentication
- Storage buckets for venue assets are publicly readable but writable only by admins

## Extending the Backend

### Adding a New Table
1. Add the `CREATE TABLE` statement to a new migration file
2. Enable RLS: `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
3. Add RLS policies (use `admin_all_*` pattern for venue-scoped tables)
4. Run the migration

### Adding Database Functions
Create edge functions (Deno/TypeScript) in `supabase/functions/`:
```bash
supabase functions new send-booking-confirmation
```

### Adding Payment Processing
The `transactions` table records payments. Integrate with:
- **Razorpay** / **PayU** for UPI/Card payments
- Create a Supabase Edge Function to verify payment webhooks
- Update `is_paid` flag on successful verification

## Payment Integration

> ⚠️ **Important gap**: The current booking flow creates reservations but does **not** process real-time payments. Customers who select "Pay online" get a pending booking — they still need to pay at the venue or through a separate payment link.

### Recommended flow with Razorpay (or similar)

1. **On booking form submit**:
   - Create a payment order via Razorpay Order API (server-side edge function)
   - Return `order_id` to the frontend
   - Open Razorpay checkout modal in the browser

2. **On payment success** (Razorpay callback):
   ```javascript
   // Verify payment signature (server-side in edge function)
   // Then mark booking as paid:
   const { error } = await supabase.rpc('confirm_payment', {
     p_booking_id: bookingId,
     p_payment_id: razorpayPaymentId,
     p_payment_method: 'UPI'
   });
   ```

3. **Add the `confirm_payment` RPC** (in a new migration):
   ```sql
   create or replace function public.confirm_payment(
     p_booking_id uuid,
     p_payment_id text,
     p_payment_method text
   ) returns jsonb language plpgsql security definer as $$
   declare
     v_booking record;
   begin
     select * into v_booking from public.bookings where id = p_booking_id;
     if not found then return jsonb_build_object('error', 'Booking not found'); end if;

     update public.bookings set is_paid = true, payment_method = p_payment_method
     where id = p_booking_id;

     update public.booking_slots set status = 'confirmed'
     where court_id = v_booking.court_id
       and booking_date = v_booking.booking_date
       and hour = v_booking.slot_hour;

     update public.transactions set is_paid = true
     where booking_id = p_booking_id;

     return jsonb_build_object('status', 'paid');
   end;
   $$;
   ```

4. **For platform bookings** (Playo, Hudle, KheloMore):
   These platforms handle their own payments. Create a webhook endpoint (Supabase Edge Function) that listens for their booking-confirmation webhooks and auto-creates bookings via `create_booking` with `source = 'playo'` (etc.).

## Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Backend | Supabase (PostgreSQL) | BaaS with auth, RLS, realtime, and auto-generated REST API. Zero server management. |
| Database | PostgreSQL 15 | Full-text search, JSONB, window functions for analytics. |
| Auth | Supabase Auth | Built-in JWT, RLS integration, social logins. |
| Website | Vanilla HTML/CSS/JS | Zero build step, works immediately, easy to customize. |
| Flutter Client | supabase_flutter | Native Flutter SDK with streaming, auth, and realtime. |
| Currency | INR (configurable) | All monetary columns use `numeric` type with configurable currency. |
| Time Zones | Asia/Kolkata (default) | Configurable per venue in `venues.timezone`. |

## Migrating from MockData

The existing Flutter app uses `MockData` (static in-memory data). The `SupabaseService` class
in `lib/data/supabase_service.dart` mirrors every `MockData` method signature but calls
Supabase instead. The migration strategy:

1. Replace method calls one screen at a time
2. Add `async`/`await` to screen methods
3. Call `AppStateNotifier.notifyChange()` where applicable
4. Test each screen before moving to the next

**Recommended order**: Courts → Booking Slots → Players → Transactions → Revenue → Pricing
