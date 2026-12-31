// Application use case: coordinates domain objects and ports, without Supabase or Next.js imports.
import { Booking } from "@/domain/entities/booking";
import { BookingOverlapError } from "@/domain/errors/domain-errors";
import type { BookingRepository } from "@/domain/repositories/booking-repository";
import type { DateRange } from "@/domain/value-objects/date-range";
import type { Money } from "@/domain/value-objects/money";

export interface CreateBookingInput {
  id: string;
  itemId: string;
  renterId: string;
  dateRange: DateRange;
  totalPrice: Money;
}

export interface CreateBookingDeps {
  bookingRepo: BookingRepository;
}

export async function createBooking(
  input: CreateBookingInput,
  deps: CreateBookingDeps,
): Promise<Booking> {
  const existingSlots = await deps.bookingRepo.findByItemId(input.itemId);

  // Cancelled bookings no longer block dates; all other existing slots do.
  const hasConflict = existingSlots.some(
    (slot) =>
      slot.status !== "cancelled" && slot.dateRange.overlaps(input.dateRange),
  );

  if (hasConflict) {
    throw new BookingOverlapError();
  }

  const booking = new Booking({
    id: input.id,
    itemId: input.itemId,
    renterId: input.renterId,
    dateRange: input.dateRange,
    totalPrice: input.totalPrice,
    status: "pending",
  });

  await deps.bookingRepo.save({
    id: booking.id,
    itemId: booking.itemId,
    renterId: booking.renterId,
    dateRange: booking.dateRange,
    totalPrice: booking.totalPrice,
    status: booking.status,
  });

  return booking;
}
