// Application use case: confirms a pending booking, without Supabase or Next.js imports.
import { BookingNotFoundError } from "@/domain/errors/domain-errors";
import type { BookingRepository } from "@/domain/repositories/booking-repository";
import { Booking } from "@/domain/entities/booking";

export interface ConfirmBookingInput {
  bookingId: string;
}

export interface ConfirmBookingDeps {
  bookingRepo: BookingRepository;
}

export async function confirmBooking(
  input: ConfirmBookingInput,
  deps: ConfirmBookingDeps,
): Promise<Booking> {
  const slot = await deps.bookingRepo.findById(input.bookingId);

  if (!slot) {
    throw new BookingNotFoundError();
  }

  // Rehydrate the domain entity: the repo returns a slot record, not a Booking.
  const booking = new Booking({
    id: slot.id,
    itemId: slot.itemId,
    renterId: slot.renterId,
    dateRange: slot.dateRange,
    totalPrice: slot.totalPrice,
    status: slot.status,
  });

  // The entity owns the transition rule (only pending bookings can confirm).
  booking.confirm();

  await deps.bookingRepo.updateStatus(slot.id, "confirmed");

  return booking;
}
