# Next lesson: wire the "Decline / Cancel Booking" flow, explained in plain terms

The previous lesson asked you to build the owner-side Confirm flow. That part is now **implemented in this repo** — use it as your worked example, not as homework. Your exercise is the remaining half: making **Decline** (owner refuses a request) and **Cancel Booking** (renter backs out) real.

## 1. The one idea, restated simply

Picture the app as a restaurant:

- The **kitchen** (`src/domain`) holds recipes (rules) and never sees a customer.
- The **head chef** (`src/application`) reads one ticket at a time and coordinates the kitchen.
- The **storeroom and suppliers** (`src/infrastructure`) deal with outside companies (Supabase). The kitchen asks for "bookings" through a promise written as an interface (a **port**); whoever keeps that promise with real technology is an **adapter**.
- The **dining room** (`src/presentation` and `src/app`) is everything the customer sees, plus the waiters (Server Actions) who carry orders in and plates out.

Requests travel inward; knowledge never travels outward. Code follows the same arrow: import only from folders closer to `src/domain`, never the reverse.

## 2. Your worked example: the Confirm flow (already in the repo)

Read these files in order. This is the pattern you will copy for cancel/decline:

1. `src/domain/entities/booking.ts` — `confirm()` guards the rule "only pending bookings can be confirmed".
2. `src/domain/repositories/booking-repository.ts` — the port's promises, now including `renterId` and `totalPrice` on every slot.
3. `src/application/use-cases/confirm-booking.ts` — load the slot with `findById`, rebuild a real `Booking`, call `booking.confirm()`, persist with `updateStatus`. Note there is no `if (status === "pending")` in the use case — the entity owns that rule.
4. `src/application/use-cases/confirm-booking.test.ts` — three tests with a fake repository: pending becomes confirmed; already-confirmed throws; unknown id throws `BookingNotFoundError`.
5. `src/app/actions/booking-actions.ts` — `confirmBookingAction` builds the Supabase client and repository, calls the use case, and translates errors into `{ ok, message }`.
6. `src/presentation/components/owner-dashboard.tsx` — the Confirm button calls `handleConfirm`, which invokes the real action; if the backend is unavailable it still updates local state and explains that in the banner. The **Decline button and its ConfirmDialog are still the local mock — that is your part**.

## 3. Your exercise, step by step

### A. Domain check (read only)

Open `booking.ts` and read `cancel()`. It refuses to cancel a `completed` booking and an already-`cancelled` one, and allows everything else (pending, confirmed, active). You will not add code here. If you find yourself writing `if (status === ...)` anywhere outside this file, stop — you are duplicating a rule the entity already owns.

### B. Use case: `src/application/use-cases/cancel-booking.ts`

Model it on `confirm-booking.ts`:

1. Input: `{ bookingId: string }`; deps: `{ bookingRepo }`.
2. `findById` — if null, throw `BookingNotFoundError` (already exists in `src/domain/errors/domain-errors.ts`).
3. Rehydrate the `Booking` exactly as the confirm use case does.
4. Call `booking.cancel()` and let its guards throw.
5. `updateStatus(slot.id, "cancelled")`.
6. Return the booking.

Optional extra, only if you want the practice: define `cancelBooking` to accept an optional `reason` string and return it — a taste of how use-case inputs grow without touching the domain.

### C. Test: `src/application/use-cases/cancel-booking.test.ts`

Copy the fake repository and `slot()` helper from `confirm-booking.test.ts`. Cover four cases:

- [ ] pending → cancelled, and the stored status changed;
- [ ] confirmed → cancelled;
- [ ] completed → throws ("Cannot cancel a completed booking.");
- [ ] unknown id → throws `BookingNotFoundError`.

Run with `npx vitest run`.

### D. Server action: `src/app/actions/booking-actions.ts`

Add `cancelBookingAction(bookingId: string)` shaped like `confirmBookingAction`. Map `BookingNotFoundError` to its message; let other entity errors surface their own messages so the UI can explain "cannot cancel a completed booking".

### E. UI wiring

- Owner dashboard: in `owner-dashboard.tsx`, make the Decline button's `ConfirmDialog` confirmation call `cancelBookingAction` (keep the dialog — good UX for a destructive action). Mirror the `handleConfirm` pattern: pending state, notice banner, local fallback when the backend is unavailable.
- Renter side: `booking-card.tsx` + `bookings-dashboard.tsx` already have a Cancel button with a confirmation dialog; route its `onCancel` through the same action. You may extend `onCancel` to the async action result shape, or keep the callback and await it inside the card.

### F. Schema note (already true for confirm)

The Supabase adapter and port now read and write `renter_id` and `total_price_cents`. The real `bookings` table needs those columns (plus, eventually, a database-level overlap guard so two concurrent requests can't both pass the overlap check). No migration file ships with the repo yet.

## 4. Checklist to grade yourself

- [ ] New use case imports only from `src/domain` — no Next.js, no Supabase.
- [ ] No status-check `if` outside the entity; only `booking.cancel()`.
- [ ] All four cancel tests pass with `npx vitest run`.
- [ ] Decline and Cancel Booking work end to end when env vars and the table exist; dialogs, banners, and disabled states behave on completed/cancelled bookings.
- [ ] `npm run lint` and `npm run build` still pass.

## 5. Plain-terms recap

- A use case is a small function: load through the port's promise, ask a domain object to apply the rule, save through the same promise.
- Its test swaps the promise's keeper for a fake, so no database is ever needed.
- UI wiring changes only the outermost file that chooses the real keeper, plus component call-sites.
- When behavior must grow, grow the use case's input — never move rules outward into the UI.

After this, natural follow-ups: server-side price calculation (stop trusting the browser's total), the database-level overlap guard, and a payment port in `src/application/ports/` with a Stripe adapter under `src/infrastructure/services/`.
