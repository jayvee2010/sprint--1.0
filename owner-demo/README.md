# Sprint — Owner Portal (round-one prototype)

Open `owner-demo/index.html` directly in a modern browser; no dependencies or server are required.

## Suggested presentation flow
1. Start with the overview: collected vs booked value, slot utilisation and outstanding balances.
2. Click an available court hour, choose a customer, and reserve with a partial payment. The calendar and metrics update immediately.
3. Open the booking, record the balance, reschedule to an available slot, or cancel. An occupied interval cannot be double-booked. A paid cancellation shows a refund due; it does not pretend to issue a refund.
4. In Calendar, block maintenance hours or promote a waiting customer after a cancellation releases a slot.
5. In Pricing, set a 20% off-peak price for an available hour. New bookings use the override.
6. In Customers, save a re-engagement campaign draft for at-risk regulars. In Revenue, inspect the ledger and export CSV.
7. Use Reset demo in the sidebar (or Share link dialog on mobile) before starting again.

## Scope
An independent, responsive, dependency-free prototype using fictional seeded records and browser localStorage. It is not yet integrated with the Flutter, Supabase or PlaySphere applications. Payment recording, refund liabilities, and campaign drafts are local simulations; there are no real payments, messages, login, cross-device synchronisation or multi-user booking locks.
