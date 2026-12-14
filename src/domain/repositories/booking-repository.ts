// Pure domain port: describes storage behavior without naming Supabase or SQL.
import type { DateRange } from "@/domain/value-objects/date-range";

export interface ExistingBookingSlot {
  id: string;
  itemId: string;
  dateRange: DateRange;
  status: "pending" | "confirmed" | "active" | "completed" | "cancelled";
}

export interface BookingRepository {
  findByItemId(itemId: string): Promise<ExistingBookingSlot[]>;
  save(booking: ExistingBookingSlot): Promise<void>;
}
