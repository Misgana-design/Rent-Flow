// Pure domain port: describes storage behavior without naming Supabase or SQL.
import type { DateRange } from "@/domain/value-objects/date-range";
import type { Money } from "@/domain/value-objects/money";

export interface ExistingBookingSlot {
  id: string;
  itemId: string;
  renterId: string;
  dateRange: DateRange;
  totalPrice: Money;
  status: "pending" | "confirmed" | "active" | "completed" | "cancelled";
}

export interface BookingRepository {
  findByItemId(itemId: string): Promise<ExistingBookingSlot[]>;
  findById(bookingId: string): Promise<ExistingBookingSlot | null>;
  save(booking: ExistingBookingSlot): Promise<void>;
  updateStatus(
    bookingId: string,
    status: ExistingBookingSlot["status"]
  ): Promise<void>;
}
