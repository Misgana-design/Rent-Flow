"use server";

// Thin Next.js Server Action: adapts form/action input -> use case -> UI result.
import { createBooking } from "@/application/use-cases/create-booking";
import { confirmBooking } from "@/application/use-cases/confirm-booking";
import {
  BookingNotFoundError,
  BookingOverlapError,
} from "@/domain/errors/domain-errors";
import { DateRange } from "@/domain/value-objects/date-range";
import { Money } from "@/domain/value-objects/money";
import { SupabaseBookingRepository } from "@/infrastructure/repositories/supabase-booking-repository";
import { createServerSupabaseClient } from "@/infrastructure/supabase/server-client";

export interface CreateBookingActionInput {
  itemId: string;
  renterId: string;
  startDate: string;
  endDate: string;
  totalPriceCents: number;
}

export interface BookingActionResult {
  ok: boolean;
  message: string;
}

export async function createBookingAction(
  input: CreateBookingActionInput,
): Promise<BookingActionResult> {
  try {
    const supabase = createServerSupabaseClient();
    const bookingRepo = new SupabaseBookingRepository(supabase);

    await createBooking(
      {
        id: crypto.randomUUID(),
        itemId: input.itemId,
        renterId: input.renterId,
        dateRange: new DateRange(
          new Date(input.startDate),
          new Date(input.endDate),
        ),
        totalPrice: Money.fromCents(input.totalPriceCents),
      },
      { bookingRepo },
    );

    return { ok: true, message: "Booking request created!" };
  } catch (error) {
    if (error instanceof BookingOverlapError) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Could not create booking right now." };
  }
}

export async function confirmBookingAction(
  bookingId: string,
): Promise<BookingActionResult> {
  try {
    const supabase = createServerSupabaseClient();
    const bookingRepo = new SupabaseBookingRepository(supabase);

    const booking = await confirmBooking({ bookingId }, { bookingRepo });

    return {
      ok: true,
      message: `Booking ${booking.id} confirmed.`,
    };
  } catch (error) {
    if (error instanceof BookingNotFoundError) {
      return { ok: false, message: error.message };
    }
    if (error instanceof Error) {
      return { ok: false, message: error.message };
    }
    return { ok: false, message: "Could not confirm booking right now." };
  }
}
