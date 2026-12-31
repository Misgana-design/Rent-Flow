"use client";

import { useState } from "react";

import type { MockBooking, MockItem } from "@/presentation/mocks/mock-data";
import { ConfirmDialog } from "@/presentation/components/confirm-dialog";
import { StatusBadge } from "@/presentation/components/status-badge";
import { formatMoney, formatRange } from "@/presentation/lib/format";

interface BookingCardProps {
  booking: MockBooking;
  item: MockItem;
  /** Mock handler placeholder; later swap for a cancel Server Action. */
  onCancel?: (bookingId: string) => void;
}

export function BookingCard({ booking, item, onCancel }: BookingCardProps) {
  const [confirming, setConfirming] = useState(false);

  const cancellable = booking.status === "pending" || booking.status === "confirmed";

  function requestCancel() {
    setConfirming(false);
    onCancel?.(booking.id);
  }

  return (
    <>
      <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
        <div
          className={`flex h-20 w-full items-center justify-center rounded-xl bg-gradient-to-br text-3xl sm:h-20 sm:w-28 ${item.imageClass}`}
          aria-hidden
        >
          {item.emoji}
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold text-slate-900">{item.title}</h3>
          <p className="mt-0.5 text-sm text-slate-500">{formatRange(booking.startDate, booking.endDate)}</p>
          <p className="mt-0.5 text-sm text-slate-500">
            {item.location} · {formatMoney(booking.totalPriceCents)} total
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
          <StatusBadge status={booking.status} />
          {cancellable && onCancel && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
              Cancel Booking
            </button>
          )}
        </div>
      </article>

      <ConfirmDialog
        open={confirming}
        title="Cancel this booking?"
        message={`Your ${booking.status} booking for "${item.title}" (${formatRange(booking.startDate, booking.endDate)}) will be cancelled. This can't be undone.`}
        confirmLabel="Cancel Booking"
        cancelLabel="Keep Booking"
        onConfirm={requestCancel}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
