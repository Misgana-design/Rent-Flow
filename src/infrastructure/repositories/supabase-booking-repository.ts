// Infrastructure adapter: implements the domain BookingRepository port using Supabase.
import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BookingRepository,
  ExistingBookingSlot,
} from "@/domain/repositories/booking-repository";
import { DateRange } from "@/domain/value-objects/date-range";
import { Money } from "@/domain/value-objects/money";

interface BookingRow {
  id: string;
  item_id: string;
  renter_id: string;
  start_date: string;
  end_date: string;
  total_price_cents: number;
  status: ExistingBookingSlot["status"];
}

const BOOKING_COLUMNS =
  "id, item_id, renter_id, start_date, end_date, total_price_cents, status";

function rowToSlot(row: BookingRow): ExistingBookingSlot {
  return {
    id: row.id,
    itemId: row.item_id,
    renterId: row.renter_id,
    dateRange: new DateRange(new Date(row.start_date), new Date(row.end_date)),
    totalPrice: Money.fromCents(row.total_price_cents),
    status: row.status,
  };
}

export class SupabaseBookingRepository implements BookingRepository {
  constructor(private readonly supabase: SupabaseClient) {}

  async findByItemId(itemId: string): Promise<ExistingBookingSlot[]> {
    const { data, error } = await this.supabase
      .from("bookings")
      .select(BOOKING_COLUMNS)
      .eq("item_id", itemId);

    if (error) {
      throw new Error(
        `Failed to load bookings for item ${itemId}: ${error.message}`,
      );
    }

    const rows = (data ?? []) as BookingRow[];

    // Translate database rows into clean domain slots with DateRange + Money
    return rows.map(rowToSlot);
  }

  async save(booking: ExistingBookingSlot): Promise<void> {
    const { error } = await this.supabase.from("bookings").insert({
      id: booking.id,
      item_id: booking.itemId,
      renter_id: booking.renterId,
      start_date: booking.dateRange.start.toISOString(),
      end_date: booking.dateRange.end.toISOString(),
      total_price_cents: booking.totalPrice.cents,
      status: booking.status,
    });

    if (error) {
      throw new Error(`Failed to save booking ${booking.id}: ${error.message}`);
    }
  }

  async findById(bookingId: string): Promise<ExistingBookingSlot | null> {
    const { data, error } = await this.supabase
      .from("bookings")
      .select(BOOKING_COLUMNS)
      .eq("id", bookingId)
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to load booking ${bookingId}: ${error.message}`);
    }

    if (!data) {
      return null;
    }

    return rowToSlot(data as BookingRow);
  }

  async updateStatus(
    bookingId: string,
    status: ExistingBookingSlot["status"],
  ): Promise<void> {
    const { error } = await this.supabase
      .from("bookings")
      .update({ status })
      .eq("id", bookingId);

    if (error) {
      throw new Error(
        `Failed to update booking ${bookingId} status: ${error.message}`,
      );
    }
  }
}
