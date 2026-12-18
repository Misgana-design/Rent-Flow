"use client";

// Presentation layer: collects user input, calls the Server Action, and shows feedback.
import { useState, type ChangeEvent } from "react";
import {
  createBookingAction,
  type BookingActionResult,
} from "@/app/actions/booking-actions";

interface BookingFormProps {
  itemId: string;
  renterId: string;
  dailyRateCents: number;
}

export function BookingForm({
  itemId,
  renterId,
  dailyRateCents,
}: BookingFormProps) {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<BookingActionResult | null>(null);

  async function handleSubmit(event: ChangeEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    // Simple preview calculation: at least 1 day when both dates are picked
    const startMs = new Date(startDate).getTime();
    const endMs = new Date(endDate).getTime();
    const days =
      Number.isFinite(startMs) && Number.isFinite(endMs) && endMs >= startMs
        ? Math.max(1, Math.round((endMs - startMs) / (1000 * 60 * 60 * 24)) + 1)
        : 1;

    const result = await createBookingAction({
      itemId,
      renterId,
      startDate,
      endDate,
      totalPriceCents: dailyRateCents * days,
    });

    setFeedback(result);
    setSubmitting(false);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-md space-y-4 rounded-lg border border-gray-200 p-6 shadow-sm"
    >
      <div>
        <label className="block text-sm font-medium">Start Date</label>
        <input
          type="date"
          required
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium">End Date</label>
        <input
          type="date"
          required
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
          className="mt-1 w-full rounded border px-3 py-2 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {submitting ? "Sending Request..." : "Request Booking"}
      </button>

      {feedback && (
        <p
          className={`text-sm font-medium ${
            feedback.ok ? "text-green-700" : "text-red-600"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </form>
  );
}
