// Zero-DB unit test using an in-memory fake that implements the domain port.
import { createBooking } from "@/application/use-cases/create-booking";
import { BookingOverlapError } from "@/domain/errors/domain-errors";
import type {
  BookingRepository,
  ExistingBookingSlot,
} from "@/domain/repositories/booking-repository";
import { DateRange } from "@/domain/value-objects/date-range";
import { Money } from "@/domain/value-objects/money";

class FakeBookingRepository implements BookingRepository {
  readonly saved: ExistingBookingSlot[] = [];

  async findByItemId(itemId: string): Promise<ExistingBookingSlot[]> {
    return this.saved.filter((slot) => slot.itemId === itemId);
  }

  async save(booking: ExistingBookingSlot): Promise<void> {
    this.saved.push(booking);
  }
}

export async function runBookingOverlapCheck(): Promise<void> {
  const repo = new FakeBookingRepository();
  const range = new DateRange(new Date("2026-12-20"), new Date("2026-12-22"));

  // First booking succeeds
  await createBooking(
    {
      id: "bk-1",
      itemId: "item-sony-a7",
      renterId: "user-1",
      dateRange: range,
      totalPrice: Money.fromDollars(75),
    },
    { bookingRepo: repo },
  );

  // Overlapping second booking is rejected with BookingOverlapError
  let threwOverlap = false;
  try {
    await createBooking(
      {
        id: "bk-2",
        itemId: "item-sony-a7",
        renterId: "user-2",
        dateRange: range,
        totalPrice: Money.fromDollars(75),
      },
      { bookingRepo: repo },
    );
  } catch (error) {
    threwOverlap = error instanceof BookingOverlapError;
  }

  if (!threwOverlap) {
    throw new Error("Expected BookingOverlapError for overlapping booking.");
  }
}
