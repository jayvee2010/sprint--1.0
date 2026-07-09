# Sprint Venue — Management Dashboard (UI Demo)

A Flutter management app for turf/venue operators, focused on running and
*improving* the business — not on the consumer booking flow. Built from the
original TurfOS spec, renamed to **Sprint**.

## What this is
- A real, standalone Flutter project (Android / iOS / Web capable via
  Flutter's normal multi-platform support).
- **UI-first demo**: all data in `lib/data/mock_data.dart` is fabricated —
  no real venue, players, or transactions. There is no backend wired up.
- Built with plain Dart model classes (no Freezed/code generation), so it
  doesn't need a `build_runner` step to compile.

## Screens included
1. **Dashboard** — today's revenue/bookings/utilisation/no-shows, a live
   court × hour grid (color-coded by status), 7-day revenue/bookings/
   utilisation chart, upcoming bookings feed.
2. **Pricing** — AI-style demand suggestions per court/time slot with an
   "Apply" action, bulk pricing rules, and a flash-deal creator.
3. **CRM** — player list segmented into Champion / Regular / At-risk / New /
   Lost, searchable, with a detail sheet (lifetime stats, private notes,
   re-engage action).
4. **Insights** — six expandable cards: utilisation heatmap, revenue
   intelligence, player behaviour (cohort pie chart), pricing performance,
   no-show impact, and a benchmarking opt-in.
5. **Revenue** — P&L summary, average booking value trend, revenue by
   source, cash-flow forecast, and payout history.

Navigation is adaptive: a side rail on wide/tablet layouts, a bottom nav bar
on narrow/mobile layouts (per the original spec's "data density for venue
operators" rule).

## Honesty check — what this is *not*
- **Not compiled or run in this sandbox.** This environment has no Flutter
  SDK and no network access to install one, so I wrote the code carefully
  against known-good Flutter/Dart APIs but could not verify it builds.
  Run `flutter analyze` after `pub get` before trusting it fully.
- **No backend.** Supabase/Firebase/Razorpay/Maps integrations from the
  original spec are not implemented — buttons like "Apply AI suggestions"
  or "Launch flash deal" just update local state / show a snackbar.
- **Not all spec sections are built.** This covers the venue-management
  surfaces you asked for (dashboard, pricing, CRM, insights, revenue). Not
  included: onboarding wizard, staff management, equipment/canteen POS,
  membership management, notifications centre, or the consumer Player app.

## Running it
```bash
flutter pub get
flutter run -d chrome     # or an emulator/device id from `flutter devices`
```

## Next steps if you want to keep going
- Wire real data: replace `MockData` calls with a repository layer backed
  by Supabase/Firebase.
- Add the remaining B2B screens (staff, membership, equipment/POS,
  notifications centre) using the same `SprintCard` / `MetricCard` /
  `SectionHeader` components already in `lib/widgets/shared_widgets.dart`.
- Add `go_router` once there's more than one navigation level (e.g. player
  detail as its own route instead of a bottom sheet).
