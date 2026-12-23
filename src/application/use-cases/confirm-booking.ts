import { Booking } from "@/domain/entities/booking";
import type { BookingRepository } from "@/domain/repositories/booking-repository";
import { Money } from "@/domain/value-objects/money";

export interface ConfirmBookingDeps {
  bookingRepo: BookingRepository;
}

export async function confirmBooking(
  bookingId: string,
  deps: ConfirmBookingDeps,
): Promise<{ id: string; status: "confirmed" }> {
  const slot = await deps.bookingRepo.findById(bookingId);

  if (!slot) {
    throw new Error(`Booking ${bookingId} was not found.`);
  }

  // Rehydrate a minimal Booking entity so the domain enforces the status rule
  const booking = new Booking({
    id: slot.id,
    itemId: slot.itemId,
    renterId: "unknown", // replaced once we store renterId on ExistingBookingSlot
    dateRange: slot.dateRange,
    totalPrice: Money.fromCents(0),
    status: slot.status,
  });

  // Domain rule decides if pending -> confirmed is allowed
  booking.confirm();

  await deps.bookingRepo.updateStatus(booking.id, booking.status);

  return { id: booking.id, status: "confirmed" };
}
