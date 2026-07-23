# Cabana Billing

A small web app for a cabana/resort: reservations, restaurant billing,
additional charges, commissions, an automatically-calculated final bill,
expense tracking, and monthly reports.

Two folders:

- `backend/` — NestJS + MongoDB (Mongoose) REST API
- `frontend/` — React + Vite + TypeScript + Tailwind admin dashboard

Only one login type exists right now: **admin**. Anyone with the login
can see and edit everything (reservations, bills, expenses, reports).

## How it fits together

```
Reservation → Advance Payment → Check-In → Restaurant Bills →
Additional Charges → Commissions → Final Bill (auto-calculated) →
Check-Out → Monthly Reports
```

- A **Reservation** carries the room charge, advance payment, and an
  auto-calculated room **Balance** (`roomCharge - advancePayment`).
- **Restaurant Bills** can optionally link to a reservation, or stand
  alone for walk-in restaurant customers.
- **Additional Charges** (BBQ, Extra Bed, Heater, Laundry, Transport,
  Other) always belong to a reservation.
- **Commissions** come in two kinds — Room (with a Booking Source) and
  Restaurant — both linked to a reservation.
- The **Final Bill** for a reservation is calculated live, every time you
  view it, from the four pieces above:

  ```
  Gross Total = Room Charge + Restaurant Bills + Additional Charges
  Final Balance = Gross Total − Advance Payment − Room Commission − Restaurant Commission
  ```

  Nothing is cached — edit a bill or charge and the final bill updates
  immediately next time you look at it.
- **Monthly Reports** (Reservations, Revenue, Commissions, Net Revenue)
  are computed the same way, aggregated over a chosen month.

## Prerequisites

- Node.js 18 or newer
- A MongoDB database — either installed locally, or a free
  [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (recommended if
  your friend doesn't want to manage a database server)

## Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:

- `MONGODB_URI` — your MongoDB connection string
- `JWT_SECRET` — change to a long random string
- `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD` — the first admin login
  you want to create

Create the first admin account (safe to re-run — it skips creation if
the username already exists):

```bash
npm run seed:admin
```

Start the API:

```bash
npm run start:dev
```

The API listens on `http://localhost:4000/api` by default (change with
`PORT` in `.env`).

## Frontend setup

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Edit `frontend/.env` if your API isn't on the default
`http://localhost:4000/api`.

Open `http://localhost:5173` and log in with the admin account you
seeded above.

## Adding more admin accounts later

There's no signup screen on purpose (admin-only tool). To add another
admin, either:

- Change `SEED_ADMIN_USERNAME`/`SEED_ADMIN_PASSWORD` in `.env` and run
  `npm run seed:admin` again, or
- Add a small script/endpoint later using `AuthService.createAdmin()` in
  `backend/src/auth/auth.service.ts` — the method already exists, it's
  just not wired to a route yet (kept that way deliberately since this
  is an admin-only tool with no signup flow).

## Project structure

```
backend/src/
  auth/                 admin login (JWT), seed script
  reservations/          reservation CRUD + check-in/out/confirm/cancel
  restaurant-bills/       restaurant bills (linked or walk-in)
  additional-charges/     BBQ / extra bed / heater / laundry / transport / other
  commissions/            room + restaurant commissions
  final-bill/             live final bill calculation per reservation
  expenses/               business expense tracking
  reports/                monthly aggregated reports
  common/                 shared enums + auto-numbering (Counter/SequenceService)

frontend/src/
  api/                    axios client + one wrapper file per resource
  context/AuthContext.tsx JWT session state
  components/             Layout (sidebar), ProtectedRoute, StatusBadge
  pages/                  Dashboard, Login, Expenses, Reports, Restaurant Bills
  pages/reservations/     list, create/edit form, detail page
  pages/reservations/sections/  the bills/charges/commissions/final-bill
                                 panels embedded in the reservation detail page
```

## Notes on a few judgment calls

The spec you shared didn't fully pin down a couple of things — here's
what was assumed, and where to change it if it's wrong:

- **Revenue Report anchor date**: room revenue is grouped by the
  reservation's *check-in* date, restaurant revenue by the bill's own
  date, additional charges by their own date. Reservation counts use the
  *reservation date*; check-in/check-out counts use the actual
  check-in/check-out timestamps (set when you click those buttons, not
  the planned dates). Adjust in `backend/src/reports/reports.service.ts`
  if a different convention makes more sense for how the business
  actually books.
- **Net Revenue** follows the spec exactly: `Gross Revenue − Total
  Commissions` (no expenses subtracted). Total Expenses for the month is
  shown separately on the Reports page so it's never confused with Net
  Revenue.
- **Payment Status** on restaurant bills defaults to a 3-value set
  (Paid / Unpaid / Partially Paid) since the spec mentioned the field but
  not its options.
- Auto-generated numbers look like `RES-0001`, `RB-0001` and are
  guaranteed unique/sequential even under concurrent use (backed by an
  atomic MongoDB counter, not "count existing rows + 1").

## Verification status

I wasn't able to run `npm install` / a full build in the sandbox this
was built in (its network access blocks the npm registry), so this
hasn't been compiled or run end-to-end yet. Everything was written and
manually cross-checked (import paths, DTO fields matching what the
frontend sends, enum values matching between backend and frontend), but
please run through `npm install` on both folders and a quick smoke test
(create a reservation, add a restaurant bill, check the final bill
number) before relying on it — and let me know what you hit so it can
get fixed.
