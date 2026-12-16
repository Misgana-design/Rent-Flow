// Infrastructure adapter: implements the domain BookingRepository port using Supabase.
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BookingRepository,
  ExistingBookingSlot,
} from "@/domain/repositories/booking-repository";
import { DateRange } from "@/domain/value-objects/date-range";

interface BookingRow {
  id: string;
  item_id: string;
  start_date: string;
  end_date: string;
  status: ExistingBookingSlot["status"];
}

export class SupabaseBookingRepository implements BookingRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findByItemId(itemId: string): Promise<ExistingBookingSlot[]> {
    const { data, error } = await this.supabase
      .from("bookings")
      .select("id, item_id, start_date, end_date, status")
      .eq("item_id", itemId);

    if (error) {
      throw new Error(
        `Failed to load bookings for item ${itemId}: ${error.message}`,
      );
    }

    const rows = (data ?? []) as BookingRow[];

    // Translate database rows into clean domain slots with DateRange
    return rows.map((row) => ({
      id: row.id,
      itemId: row.item_id,
      dateRange: new DateRange(
        new Date(row.start_date),
        new Date(row.end_date),
      ),
      status: row.status,
    }));
  }

  async save(booking: ExistingBookingSlot): Promise<void> {
    const { error } = await this.supabase.from("bookings").insert({
      id: booking.id,
      item_id: booking.itemId,
      start_date: booking.dateRange.start.toISOString(),
      end_date: booking.dateRange.end.toISOString(),
      status: booking.status,
    });

    if (error) {
      throw new Error(`Failed to save booking ${booking.id}: ${error.message}`);
    }
  }
}
