// Pure domain file: NO Next.js, React, or Supabase imports allowed here.

export class BookingOverlapError extends Error {
  readonly code = "BOOKING_OVERLAP";

  constructor(
    message = "The requested dates overlap with an existing booking.",
  ) {
    super(message);
    this.name = "BookingOverlapError";
  }
}

export class BookingNotFoundError extends Error {
  readonly code = "BOOKING_NOT_FOUND";

  constructor(message = "Booking not found.") {
    super(message);
    this.name = "BookingNotFoundError";
  }
}
