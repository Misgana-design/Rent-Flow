// Pure domain file: NO Next.js, React, or Supabase imports allowed here.

export class Money {
  readonly cents: number;

  private constructor(cents: number) {
    // Domain invariant: money must be a finite integer and non-negative for RentFlow prices/totals
    if (!Number.isInteger(cents) || cents < 0) {
      throw new Error("Money cents must be a non-negative integer.");
    }
    this.cents = cents;
  }

  static fromCents(cents: number): Money {
    return new Money(cents);
  }

  // Converts decimal dollars (e.g., 19.99) into integer cents safely
  static fromDollars(amount: number): Money {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new Error("Dollar amount must be a non-negative finite number.");
    }
    return new Money(Math.round(amount * 100));
  }

  add(other: Money): Money {
    return new Money(this.cents + other.cents);
  }

  multiply(factor: number): Money {
    if (!Number.isFinite(factor) || factor < 0) {
      throw new Error("Multiplier must be a non-negative finite number.");
    }
    return new Money(Math.round(this.cents * factor));
  }
}
