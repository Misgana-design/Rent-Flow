"use client";

// Presentation layer: collects user input and shows live feedback.
// Three submit paths, in priority order:
//   1. `onSubmit` callback prop (future wiring for real Server Actions such as
//      confirmBookingAction without touching this component again).
//   2. `mockMode` internal handler: overlap check against `busyRanges` mock data.
//   3. The existing `createBookingAction` Server Action (unchanged behavior).
import { useState, type FormEvent } from "react";

import {
  createBookingAction,
  type BookingActionResult,
} from "@/app/actions/booking-actions";
import {
  countDaysInclusive,
  formatDate,
  formatMoney,
  rangesOverlap,
} from "@/presentation/lib/format";

export interface BusyDateRange {
  startDate: string;
  endDate: string;
}

interface BookingFormProps {
  itemId: string;
  renterId: string;
  dailyRateCents: number;
  /** Non-cancelled bookings for this item; used for overlap preview + mock submit. */
  busyRanges?: BusyDateRange[];
  /** When true, the form simulates the request locally with mock data. */
  mockMode?: boolean;
  /** Optional injected submit handler for future real wiring. */
  onSubmit?: (input: {
    startDate: string;
    endDate: string;
    totalPriceCents: number;
  }) => Promise<BookingActionResult>;
}

export function BookingForm({
  itemId,
  renterId,
  dailyRateCents,
  busyRanges = [],
  mockMode = false,
  onSubmit,
}: BookingFormProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<BookingActionResult | null>(null);

  const days =
    startDate && endDate ? countDaysInclusive(startDate, endDate) : 0;
  const totalCents = days > 0 ? dailyRateCents * days : 0;

  const conflictingRange =
    startDate &&
    endDate &&
    days > 0 &&
    busyRanges.find((range) =>
      rangesOverlap(startDate, endDate, range.startDate, range.endDate),
    );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (days <= 0 || conflictingRange || submitting) return;

    setSubmitting(true);
    setFeedback(null);

    const input = {
      startDate,
      endDate,
      totalPriceCents: totalCents,
    };

    let result: BookingActionResult;
    if (onSubmit) {
      result = await onSubmit(input);
    } else if (mockMode) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      result = conflictingRange
        ? { ok: false, message: "Those dates overlap an existing booking." }
        : {
            ok: true,
            message: "Request sent! The owner will review it shortly.",
          };
    } else {
      result = await createBookingAction({
        itemId,
        renterId,
        ...input,
      });
    }

    setFeedback(result);
    setSubmitting(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div className="flex items-baseline justify-between">
        <span className="text-2xl font-bold text-slate-900">
          {formatMoney(dailyRateCents)}
        </span>
        <span className="text-sm text-slate-500">per day</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="booking-start" className="text-sm font-medium text-slate-700">
            Start Date
          </label>
          <input
            id="booking-start"
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
        <div>
          <label htmlFor="booking-end" className="text-sm font-medium text-slate-700">
            End Date
          </label>
          <input
            id="booking-end"
            type="date"
            required
            min={startDate || undefined}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      {days > 0 && (
        <div className="space-y-1.5 rounded-xl bg-slate-50 p-4 text-sm">
          <div className="flex justify-between text-slate-500">
            <span>
              {formatMoney(dailyRateCents)} × {days} {days === 1 ? "day" : "days"}
            </span>
            <span className="font-medium text-slate-700">{formatMoney(totalCents)}</span>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-1.5 font-semibold text-slate-900">
            <span>Estimated total</span>
            <span>{formatMoney(totalCents)}</span>
          </div>
        </div>
      )}

      {conflictingRange && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 ring-1 ring-red-600/20">
          Those dates overlap an existing booking (
          {formatDate(conflictingRange.startDate)} – {formatDate(conflictingRange.endDate)}
          ). Pick another range.
        </p>
      )}

      <button
        type="submit"
        disabled={submitting || days <= 0 || Boolean(conflictingRange)}
        className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {submitting ? "Sending Request..." : "Request Booking"}
      </button>

      {feedback && (
        <p
          className={`rounded-lg px-3 py-2 text-sm font-medium ${
            feedback.ok
              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
              : "bg-red-50 text-red-600 ring-1 ring-red-600/20"
          }`}
        >
          {feedback.message}
        </p>
      )}

      {busyRanges.length > 0 && (
        <div className="border-t border-slate-100 pt-3">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Unavailable dates
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {busyRanges.map((range) => (
              <span
                key={`${range.startDate}-${range.endDate}`}
                className="rounded-md bg-red-50 px-2 py-1 text-xs font-medium text-red-600 ring-1 ring-red-600/20"
              >
                {formatDate(range.startDate)} – {formatDate(range.endDate)}
              </span>
            ))}
          </div>
        </div>
      )}
    </form>
  );
}
