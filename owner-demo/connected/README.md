# Sprint — connected round-one demo

## Run it locally

Requires Node.js 22.13+ (Node 24 recommended). No dependency install is required.

```sh
npm run build
npm test
npm run dev
```

- Player: http://127.0.0.1:4173/
- Owner: http://127.0.0.1:4173/owner

The local preview uses an in-memory SQLite implementation of the same database adapter, so restarting the local server resets its records. The hosted site uses a persistent Cloudflare D1 binding.

## Demo sequence

1. On the player home, pick a sport, date, and available time; select duration and confirm a pay-at-venue demo reservation.
2. Follow the link on the receipt to the owner portal, or open the owner calendar in a second window. The same booking reference, amount and customer appear automatically.
3. Record payment on the owner side. My bookings on the player side reflects the recorded balance within a few seconds.
4. Cancel from the player side to release the slot. If a demo payment was recorded, the owner sees a refund liability; no money moves.
5. On the owner Pricing screen, apply an off-peak price or block a slot. Player availability and price reflect the change.
6. Owner Reset demo resets the entire shared fictional workspace, not just that browser. Confirm before resetting.

## Architecture and boundaries

A private role-switching demo. The static owner interface is retained with a new customer UI, an authoritative server-side booking/pricing API, a persistent D1 store and optimistic version checks to prevent concurrent overlap. The browser only stores a random demo-player session key; owner and player persist changes to the same backend. The application is intentionally limited to one fictitious venue and three courts, with illustrative generated photography and fixed demo-player identity. Do not enter real customer data.

Six integration tests cover server-side prices, session isolation in player booking history, competing reservations, owner blocks and prices, payment sync, cancellation, and stale/invalid owner changes. The private Site access gate is the only real authentication boundary; the role switch is for demonstration, not production authorization. Real payments, refunds, authentication, multi-venue discovery and messaging are not connected. Do not deploy publicly with real customer or payment data.

The original Flutter/PlaySphere projects are unchanged; this is a separate full-stack web prototype.


## Sprint Matchday refresh
The player app now includes a branded discovery experience, individual court profiles, and a Matchday planning view. Owners can publish facility, dimension, surface, rules and equipment information from **Venue profile**. All booking, pricing, blocking, payment status and court metadata changes use the existing shared D1 state with optimistic concurrency.
Matchday offers a device-local checklist, estimated squad split and copyable plan, plus Kothrud sports store listings and Google Maps area searches. Venue details and images are illustrative; shops are area directory listings checked December 2026, not live inventory or measured distances. The private prototype does not collect payments or offer production role authentication.
