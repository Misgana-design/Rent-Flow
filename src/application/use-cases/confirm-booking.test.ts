import { describe, test, expect } from "vitest";
import { confirmBooking } from "@/application/use-cases/confirm-booking";
import { BookingNotFoundError } from "@/domain/errors/domain-errors";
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

  async findById(id: string): Promise<ExistingBookingSlot | null> {
    return this.saved.find((slot) => slot.id === id) ?? null;
  }

  async updateStatus(
    id: string,
    status: ExistingBookingSlot["status"],
  ): Promise<void> {
    const booking = this.saved.find((slot) => slot.id === id);
    if (booking) {
      booking.status = status;
    }
  }

  async save(booking: ExistingBookingSlot): Promise<void> {
    this.saved.push(booking);
  }
}

function slot(
  id: string,
  status: ExistingBookingSlot["status"],
): ExistingBookingSlot {
  return {
    id,
    itemId: "item-sony-a7",
    renterId: "user-demo-renter",
    dateRange: new DateRange(new Date("2026-12-20"), new Date("2026-12-22")),
    totalPrice: Money.fromCents(7500),
    status,
  };
}

describe("confirmBooking use case", () => {
  test("confirms a pending booking and persists the new status", async () => {
    const repo = new FakeBookingRepository();
    repo.saved.push(slot("bk-1", "pending"));

    const booking = await confirmBooking(
      { bookingId: "bk-1" },
      { bookingRepo: repo },
    );

    expect(booking.status).toBe("confirmed");
    expect(repo.saved[0].status).toBe("confirmed");
  });

  test("throws when the booking is already confirmed", async () => {
    const repo = new FakeBookingRepository();
    repo.saved.push(slot("bk-1", "confirmed"));

    await expect(
      confirmBooking({ bookingId: "bk-1" }, { bookingRepo: repo }),
    ).rejects.toThrow('Cannot confirm a booking with status "confirmed".');
  });

  test("throws a BookingNotFoundError for an unknown booking", async () => {
    const repo = new FakeBookingRepository();

    await expect(
      confirmBooking({ bookingId: "bk-missing" }, { bookingRepo: repo }),
    ).rejects.toThrow(BookingNotFoundError);
  });
});
