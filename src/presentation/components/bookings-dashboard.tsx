"use client";

import { useMemo, useState } from "react";

import { BookingCard } from "@/presentation/components/booking-card";
import type {
  MockBooking,
  MockBookingStatus,
  MockItem,
} from "@/presentation/mocks/mock-data";

type BookingTab = "all" | MockBookingStatus;

const tabs: { key: BookingTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "confirmed", label: "Confirmed" },
  { key: "cancelled", label: "Cancelled" },
  { key: "completed", label: "Completed" },
];

interface BookingsDashboardProps {
  bookings: MockBooking[];
  items: MockItem[];
}

export function BookingsDashboard({ bookings: initialBookings, items }: BookingsDashboardProps) {
  const [bookings, setBookings] = useState(initialBookings);
  const [tab, setTab] = useState<BookingTab>("all");

  const itemById = useMemo(() => {
    const map = new Map<string, MockItem>();
    for (const item of items) map.set(item.id, item);
    return map;
  }, [items]);

  const visibleBookings = useMemo(
    () =>
      bookings.filter((booking) => {
        if (tab === "all") return true;
        return booking.status === tab;
      }),
    [bookings, tab],
  );

  const countFor = (key: BookingTab) =>
    key === "all"
      ? bookings.length
      : bookings.filter((b) => b.status === key).length;

  // Mock cancel handler; later swap for a real Server Action.
  function handleCancel(bookingId: string) {
    setBookings((current) =>
      current.map((booking) =>
        booking.id === bookingId ? { ...booking, status: "cancelled" } : booking,
      ),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === key
                ? "bg-indigo-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {label}
            <span className={`ml-1.5 text-xs ${tab === key ? "text-indigo-200" : "text-slate-400"}`}>
              {countFor(key)}
            </span>
          </button>
        ))}
      </div>

      {visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="font-medium text-slate-700">Nothing here yet</p>
          <p className="mt-1 text-sm text-slate-500">
            Bookings with this status will show up in this tab.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {visibleBookings.map((booking) => {
            const item = itemById.get(booking.itemId);
            if (!item) return null;
            return (
              <BookingCard
                key={booking.id}
                booking={booking}
                item={item}
                onCancel={handleCancel}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
