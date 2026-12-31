import { describe, test, expect } from "vitest";
import { createBooking } from "@/application/use-cases/create-booking";
import { Booking } from "@/domain/entities/booking";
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

describe("createBooking use case", () => {
  test("rejects overlapping booking", async () => {
    const repo = new FakeBookingRepository();
    const range = new DateRange(new Date("2026-12-20"), new Date("2026-12-22"));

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

    await expect(
      createBooking(
        {
          id: "bk-2",
          itemId: "item-sony-a7",
          renterId: "user-2",
          dateRange: range,
          totalPrice: Money.fromDollars(75),
        },
        { bookingRepo: repo },
      ),
    ).rejects.toThrow(BookingOverlapError);
  });

  test("allows non-overlapping dates on the same item", async () => {
    const repo = new FakeBookingRepository();

    await createBooking(
      {
        id: "bk-1",
        itemId: "item-sony-a7",
        renterId: "user-1",
        dateRange: new DateRange(
          new Date("2026-12-20"),
          new Date("2026-12-22"),
        ),
        totalPrice: Money.fromDollars(75),
      },
      { bookingRepo: repo },
    );

    const second = await createBooking(
      {
        id: "bk-2",
        itemId: "item-sony-a7",
        renterId: "user-2",
        dateRange: new DateRange(
          new Date("2026-12-23"),
          new Date("2026-12-25"),
        ),
        totalPrice: Money.fromDollars(75),
      },
      { bookingRepo: repo },
    );

    expect(second.id).toBe("bk-2");
    expect(repo.saved).toHaveLength(2);
  });

  test("does not let a cancelled booking block new dates", async () => {
    const repo = new FakeBookingRepository();
    const range = new DateRange(new Date("2026-12-20"), new Date("2026-12-22"));

    repo.saved.push({
      id: "bk-cancelled",
      itemId: "item-sony-a7",
      renterId: "user-cancelled-renter",
      dateRange: range,
      totalPrice: Money.fromCents(7500),
      status: "cancelled",
    });

    const booking = await createBooking(
      {
        id: "bk-new",
        itemId: "item-sony-a7",
        renterId: "user-2",
        dateRange: range,
        totalPrice: Money.fromDollars(75),
      },
      { bookingRepo: repo },
    );

    expect(booking.status).toBe("pending");
  });
});

describe("Booking entity cancel() rules", () => {
  test("throws when cancelling a completed booking", () => {
    const booking = new Booking({
      id: "bk-done",
      itemId: "item-sony-a7",
      renterId: "user-1",
      dateRange: new DateRange(new Date("2026-12-01"), new Date("2026-12-03")),
      totalPrice: Money.fromDollars(75),
      status: "completed",
    });

    expect(() => booking.cancel()).toThrow(
      "Cannot cancel a completed booking.",
    );
  });
});
