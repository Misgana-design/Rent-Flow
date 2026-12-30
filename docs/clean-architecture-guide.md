# Clean Architecture in RentFlow — a code-grounded guide

This guide explains Clean Architecture using this repository's own files. All paths are relative to `rentflow/`. Read it alongside the files it quotes; every claim maps to code you can open.

## 1. The problem Clean Architecture exists to solve

A rental marketplace has rules that are true regardless of technology: two bookings can't claim the same dates for the same item, a completed booking can't be cancelled, money math can't suffer floating-point drift. If those rules live inside React components, Supabase query builders, or Next.js server actions, then:

- you can't test them without booting the framework and a database,
- changing the database means rewriting business logic,
- the rules get copy-pasted across UI screens and drift apart.

Clean Architecture's single fix is the **dependency rule**: source-code dependencies may only point inward, from outer rings toward inner rings, never the reverse. Inner rings must not know the names of outer-ring technology. Everything else — folder names, dependency injection, ports — is bookkeeping for that one rule.

RentFlow encodes the rings as four directories plus two framework-facing ones:

```
src/domain          <- innermost: entities, value objects, ports, domain errors
src/application     <- use cases orchestrating domain objects + ports
src/infrastructure  <- adapters implementing ports (Supabase, future Stripe)
src/presentation    <- framework-agnostic UI (BookingForm, BookingCard, ...)
src/app             <- Next.js App Router: pages, layouts, server actions (outermost)
```

Every domain file carries the rule as a comment — `// Pure domain file: NO Next.js, React, or Supabase imports allowed here.` That comment is the architecture in one sentence. You can verify compliance mechanically: grep the `domain/` and `application/` trees for `next`, `react`, and `@supabase` and expect zero hits.

## 2. Vocabulary mapped to the classic form

You will meet two overlapping dialects: Uncle Bob's "Clean Architecture" rings (entities -> use cases -> interface adapters -> frameworks/drivers) and Cockburn's "Hexagonal Architecture" (domain inside, "ports" and "adapters" on the outside). RentFlow blends them:

- **Entity** (`src/domain/entities/booking.ts`) — an object with identity (`id`) and a lifecycle.
- **Value object** (`src/domain/value-objects/*.ts`) — a typed, self-validating, immutable concept with no identity: a date range or an amount of money.
- **Use case** (`src/application/use-cases/create-booking.ts`) — one user intention as one function: "create a booking".
- **Port** (`src/domain/repositories/booking-repository.ts`) — an interface the application depends on, describing storage as behavior, never as technology.
- **Adapter** (`src/infrastructure/repositories/supabase-booking-repository.ts`) — the concrete class that fulfills a port using a real external system.
- **Composition root** (`src/app/actions/booking-actions.ts`) — the outermost code where concrete adapters are chosen and wired into use cases.
- **Frameworks & drivers** — Next.js itself, plus `src/app/`, which exists only to translate forms/HTTP into use-case calls and use-case results into UI state.

Next.js sits in the outermost ring. The codebase treats React components as presentation details and Server Actions as controllers — exactly the "interface adapters" ring.

## 3. The domain layer: rules with no imports

### `src/domain/value-objects/date-range.ts` — invariants live in constructors

```ts
constructor(start: Date, end: Date) {
  const startCopy = new Date(start.getTime());
  const endCopy = new Date(end.getTime());
  ...
  if (endCopy.getTime() < startCopy.getTime()) {
    throw new Error("DateRange end date cannot be before start date.");
  }
```

Three lessons in one class:

1. **An impossible state cannot be constructed.** Any `DateRange` that exists is valid, so every consumer is freed from re-checking "is end after start?" forever.
2. **Immutability by defense.** The constructor copies the incoming `Date` instances, so a caller mutating its own Date afterwards cannot corrupt the value object.
3. **Business predicates live on the concept they describe:**

```ts
overlaps(other: DateRange): boolean {
  return this.start.getTime() <= other.end.getTime()
      && other.start.getTime() <= this.end.getTime();
}
```

"Two ranges overlap when each starts on or before the other ends" is a domain rule, so it belongs on `DateRange`, not in a SQL fragment or a React component. The UI's overlap preview (`src/presentation/lib/format.ts` -> `rangesOverlap`) currently duplicates this rule for mock-only purposes; the authoritative copy is this method.

### `src/domain/value-objects/money.ts` — the classic value-object example

```ts
private constructor(cents: number) {
  if (!Number.isInteger(cents) || cents < 0) {
    throw new Error("Money cents must be a non-negative integer.");
  }
  this.cents = cents;
}
static fromDollars(amount: number): Money {
  return new Money(Math.round(amount * 100));
}
```

Money is stored as integer cents because decimal dollars accumulate rounding error (`0.1 + 0.2 !== 0.3`). The private constructor plus static factories (`fromCents`, `fromDollars`) is a pattern worth memorizing: the only ways to obtain a `Money` funnel through validation. `add` and `multiply` return new `Money` instances rather than mutating — operations produce values; they don't edit shared state.

### `src/domain/entities/booking.ts` — entities carry identity and state transitions

```ts
confirm(): void {
  if (this.status !== "pending") {
    throw new Error(`Cannot confirm a booking with status "${this.status}".`);
  }
  this.status = "confirmed";
}
cancel(): void {
  if (this.status === "completed") throw new Error("Cannot cancel a completed booking.");
  if (this.status === "cancelled") throw new Error("Booking is already cancelled.");
  this.status = "cancelled";
}
```

An entity differs from a value object in two ways: it has an `id` making it individually referenceable, and it mutates over time under rules. The lifecycle `pending -> confirmed -> active -> completed`, plus `cancel`, is a state machine, and the guards are the policy: "cannot cancel a completed booking" cannot be bypassed by any caller, because the only route to changing status is these methods. The test file exercises exactly that (`expect(() => booking.cancel()).toThrow(...)`).

### `src/domain/errors/domain-errors.ts` — the domain speaks in its own error vocabulary

```ts
export class BookingOverlapError extends Error {
  readonly code = "BOOKING_OVERLAP";
```

Inner layers can't return HTTP status codes or React state — those are outer concerns. A typed exception is how the domain says "a domain rule was broken" in a way outer rings can recognize (`error instanceof BookingOverlapError`) and translate into any UI or protocol they like.

## 4. The port: dependency inversion in one interface

```ts
// src/domain/repositories/booking-repository.ts
export interface BookingRepository {
  findByItemId(itemId: string): Promise<ExistingBookingSlot[]>;
  findById(bookingId: string): Promise<ExistingBookingSlot | null>;
  save(booking: ExistingBookingSlot): Promise<void>;
  updateStatus(bookingId: string, status: ExistingBookingSlot["status"]): Promise<void>;
}
```

Read the file's comment: "describes storage behavior without naming Supabase or SQL." This is the hinge of the whole architecture. Naively, application code depends on the database library; dependency inversion flips who depends on whom:

- the **use case** depends only on this interface — an abstraction owned by the inner ring;
- the **Supabase repository** depends on the interface too, *implementing* it.

The arrow between "business logic" and "Supabase" is inverted: infrastructure conforms to the domain's shape, not the reverse. Swap Supabase for Drizzle-over-Postgres, or for an in-memory store in tests, and `createBooking` doesn't change by one character. Notice also that the port speaks domain types — `DateRange` appears in `ExistingBookingSlot`, not `start_date`/`end_date` strings. A port's job is to let domain vocabulary cross the boundary unchanged.

Placement nuance worth knowing: this repo keeps repository ports in `src/domain/repositories/`, which suits "persistence contract as part of the domain language," and keeps `src/application/ports/` empty as reserved space for outbound service ports (say, a `PaymentGateway` for a future Stripe adapter). Other codebases put all ports in the application layer; both are accepted variants. What is not negotiable is that the interface lives innerward of its implementations.

## 5. The use case: orchestration without technology

From `src/application/use-cases/create-booking.ts`:

```ts
export async function createBooking(
  input: CreateBookingInput,
  deps: CreateBookingDeps,
): Promise<Booking> {
  const existingSlots = await deps.bookingRepo.findByItemId(input.itemId);

  const hasConflict = existingSlots.some(
    (slot) => slot.status !== "cancelled" && slot.dateRange.overlaps(input.dateRange),
  );
  if (hasConflict) throw new BookingOverlapError();

  const booking = new Booking({ ...input, status: "pending" });
  await deps.bookingRepo.save({ id: booking.id, itemId: booking.itemId, /* ... */ });
  return booking;
}
```

Everything a use case should be is visible here:

1. **It reads like the requirement.** "Fetch the item's bookings, reject overlaps, construct the booking, save it." No framework nouns appear.
2. **Business decisions live here, not in the UI.** `slot.status !== "cancelled"` encodes the policy that cancelled bookings free the dates — the UI merely displays chips; the use case enforces truth.
3. **Dependencies arrive as arguments.** `deps: { bookingRepo: BookingRepository }` is dependency injection in its cheapest, most honest form: no container, no service locator. The function declares what it needs; the caller supplies it. That makes the dependency visible in the signature and substitutable in tests.
4. **It returns domain objects and throws domain errors.** The use case knows nothing of `{ ok, message }` UI envelopes; translating results is an outer job.
5. **One intention per file.** When `confirmBooking` and `cancelBooking` arrive (the owner dashboard UI already has mock buttons for them), each gets its own file mirroring this one.

Why a plain function rather than a `CreateBookingService` class? A class earns its keep when it carries state or several collaborating methods; a single stateless orchestration needs neither, and a function is trivially callable from tests and server actions alike.

## 6. The adapter: translating at the boundary

From `src/infrastructure/repositories/supabase-booking-repository.ts`:

```ts
async findByItemId(itemId: string): Promise<ExistingBookingSlot[]> {
  const { data, error } = await this.supabase
    .from("bookings")
    .select("id, item_id, start_date, end_date, status")
    .eq("item_id", itemId);
  ...
  return rows.map((row) => ({
    id: row.id,
    itemId: row.item_id,
    dateRange: new DateRange(new Date(row.start_date), new Date(row.end_date)),
    status: row.status,
  }));
}
```

Three translations happen: snake_case columns become camelCase domain fields; raw date strings become a validated `DateRange`; and Supabase's `{ error }` convention becomes a thrown `Error` with context. The payoff: row-format noise (and any schema renaming) is quarantined in this one file. Its sibling `src/infrastructure/supabase/server-client.ts` handles another boundary concern — environment configuration — by failing fast with a precise message when env vars are missing. Small, boring, single-purpose: exactly what infrastructure files should be.

The adapter also teaches by its flaws:

- `save()` persists only `id/item_id/start/end/status` — it silently drops `renterId` and `totalPrice`, so the domain's richer shape isn't fully round-tripped through the port yet.
- `src/app/actions/booking-actions.ts` accepts `renterId` and `totalPriceCents` straight from client input.

These are known gaps. The lesson: a port defines a contract, but correctness at the trust boundary is still an application/adapter responsibility — validate input at the edge, and make adapters faithful to the domain shape.

## 7. The composition root: where concretes are chosen

```ts
// src/app/actions/booking-actions.ts
export async function createBookingAction(input): Promise<BookingActionResult> {
  try {
    const supabase = createServerSupabaseClient();
    const bookingRepo = new SupabaseBookingRepository(supabase);
    await createBooking(
      { id: crypto.randomUUID(), /* ... */,
        dateRange: new DateRange(new Date(input.startDate), new Date(input.endDate)),
        totalPrice: Money.fromCents(input.totalPriceCents) },
      { bookingRepo },
    );
    return { ok: true, message: "Booking request created!" };
  } catch (error) {
    if (error instanceof BookingOverlapError) return { ok: false, message: error.message };
    return { ok: false, message: "Could not create booking right now." };
  }
}
```

This short file is the entire "controller" ring, and its thinness is the metric of a healthy architecture. It does four things and nothing else:

1. parse transport input into domain types (`DateRange`, `Money.fromCents`);
2. pick concrete implementations (Supabase client + repository);
3. call the use case;
4. translate domain outcomes into a serialization-friendly UI envelope — mapping the typed `BookingOverlapError` to a user-facing message while swallowing unknown errors behind a generic one, keeping stack traces out of responses.

`crypto.randomUUID()` — an infrastructure-ish concern — rightly lives here, not in the domain.

The same pattern recurs at the UI edge: `src/presentation/components/booking-form.tsx` calls an injected `onSubmit` if provided, falls back to `createBookingAction`, and its `mockMode` simulates the overlap rule locally. Presentation depending on an abstraction (a callback prop) rather than a hardwired backend is the dependency rule applied to the frontend — which is why swapping mocks for real actions won't touch the component's markup.

## 8. The test payoff: architecture becomes testability

Open `src/application/use-cases/create-booking.test.ts`. The heart of it:

```ts
class FakeBookingRepository implements BookingRepository {
  readonly saved: ExistingBookingSlot[] = [];
  async findByItemId(itemId) { return this.saved.filter(s => s.itemId === itemId); }
  async save(booking) { this.saved.push(booking); }
  // findById, updateStatus similarly trivial
}
```

Because the use case depends on the port, testing it needs no database, no Supabase, no Next.js, no network, no mock framework — a ~25-line fake suffices. The four tests read as business specifications:

1. overlapping bookings are rejected;
2. non-overlapping ones coexist;
3. a cancelled booking frees its dates;
4. completed bookings refuse `cancel()`.

They run in milliseconds. That speed is the practical dividend of the dependency rule: the rules of the business became the cheapest code in the system to verify.

## 9. What this repo teaches by being incomplete

- **`Booking.confirm()`/`cancel()` state:** `confirm()` is now wired end to end — use case `src/application/use-cases/confirm-booking.ts`, action `confirmBookingAction`, and the owner dashboard's Confirm button call it, and its tests live in `confirm-booking.test.ts`. `cancel()` remains dormant on purpose: wiring the Decline/Cancel flows is the guided exercise in `docs/next-lesson.md`.
- **The overlap invariant can be raced.** The use case reads then writes with no transaction; two concurrent requests can both pass the check. Invariants that must survive concurrency also need enforcement at the storage boundary (a Postgres exclusion constraint or serialized RPC). Inner purity does not excuse outer enforcement.
- **Empty folders are architecture made visible.** `src/application/ports/`, `src/infrastructure/services/`, and `src/presentation/hooks/` name the slots where the payment port, payment adapter, and reusable client behavior will land — so growth extends the pattern instead of breaking it.
- **The UI duplicates `DateRange.overlaps`** as `rangesOverlap` in presentation helpers. Acceptable for mock-only previews; real booking flows should call the domain predicate (presentation may import inward freely — that direction is legal).

## 10. Rules of thumb

1. Dependencies point inward; the domain imports nothing.
2. If a rule survives a framework swap, it belongs in `domain/`; if it coordinates steps and data, it belongs in `application/`; if it talks to the outside world, it belongs behind a port in `infrastructure/`; if it renders or transports, it stays in the outermost rings.
3. Make invalid states unrepresentable: validate in constructors, expose operations that preserve invariants (`confirm`, `cancel`), not bare setters.
4. Depend on interfaces you own (ports), and let adapters come to them.
5. Keep composition — choosing concretes — in one thin outer place, and translate both directions there: transport types in, domain results out.
6. Treat "how easily can I test this?" as your architecture smoke test; this repo's answer is one fake repository and zero infrastructure.
