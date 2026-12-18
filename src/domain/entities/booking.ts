// Pure domain file: NO Next.js, React, or Supabase imports allowed here.
import type { DateRange } from "@/domain/value-objects/date-range";
import type { Money } from "@/domain/value-objects/money";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "active"
  | "completed"
  | "cancelled";

export class Booking {
  readonly id: string;
  readonly itemId: string;
  readonly renterId: string;
  readonly dateRange: DateRange;
  readonly totalPrice: Money;
  status: BookingStatus;

  constructor(params: {
    id: string;
    itemId: string;
    renterId: string;
    dateRange: DateRange;
    totalPrice: Money;
    status?: BookingStatus;
  }) {
    if (!params.id.trim() || !params.itemId.trim() || !params.renterId.trim()) {
      throw new Error("Booking requires non-empty id, itemId, and renterId.");
    }

    this.id = params.id;
    this.itemId = params.itemId;
    this.renterId = params.renterId;
    this.dateRange = params.dateRange;
    this.totalPrice = params.totalPrice;
    this.status = params.status ?? "pending";
  }

  confirm(): void {
    if (this.status !== "pending") {
      throw new Error(`Cannot confirm a booking with status "${this.status}".`);
    }
    this.status = "confirmed";
  }

  cancel(): void {
    if (this.status === "completed") {
      throw new Error("Cannot cancel a completed booking.");
    }
    if (this.status === "cancelled") {
      throw new Error("Booking is already cancelled.");
    }
    this.status = "cancelled";
  }
}
