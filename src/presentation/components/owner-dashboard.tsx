"use client";

import { useMemo, useState, type FormEvent } from "react";

import { confirmBookingAction } from "@/app/actions/booking-actions";
import { ConfirmDialog } from "@/presentation/components/confirm-dialog";
import { StatusBadge } from "@/presentation/components/status-badge";
import { formatMoney, formatRange } from "@/presentation/lib/format";
import {
  gearCategories,
  type GearCategory,
  type MockBooking,
  type MockItem,
  type MockUser,
} from "@/presentation/mocks/mock-data";

interface OwnerDashboardProps {
  bookings: MockBooking[];
  items: MockItem[];
  owner: MockUser;
}

interface NewGearDraft {
  title: string;
  category: GearCategory;
  description: string;
  dailyRateDollars: string;
}

const emptyDraft: NewGearDraft = {
  title: "",
  category: "Cameras",
  description: "",
  dailyRateDollars: "",
};

export function OwnerDashboard({ bookings: initialBookings, items: initialItems, owner }: OwnerDashboardProps) {
  const [bookings, setBookings] = useState(initialBookings);
  const [items, setItems] = useState(initialItems);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<NewGearDraft>(emptyDraft);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [decliningBookingId, setDecliningBookingId] = useState<string | null>(null);
  const [confirmingBookingId, setConfirmingBookingId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ ok: boolean; message: string } | null>(null);

  const itemById = useMemo(() => {
    const map = new Map<string, MockItem>();
    for (const item of items) map.set(item.id, item);
    return map;
  }, [items]);

  const stats = useMemo(() => {
    const pending = bookings.filter((b) => b.status === "pending").length;
    const active = bookings.filter((b) => b.status === "confirmed").length;
    const earnings = bookings
      .filter((b) => b.status === "confirmed" || b.status === "completed")
      .reduce((sum, b) => sum + b.totalPriceCents, 0);
    return { pending, active, earnings };
  }, [bookings]);

  const orderedRequests = useMemo(() => {
    const rank = (status: MockBooking["status"]) => (status === "pending" ? 0 : 1);
    return [...bookings].sort(
      (a, b) => rank(a.status) - rank(b.status) || a.startDate.localeCompare(b.startDate),
    );
  }, [bookings]);

  // Confirm goes through the real confirmBookingAction -> confirmBooking use case.
  // Decline stays a local mock: wiring it is the guided exercise in docs/next-lesson.md.
  async function handleConfirm(bookingId: string) {
    setConfirmingBookingId(bookingId);
    setNotice(null);

    const result = await confirmBookingAction(bookingId);

    setConfirmingBookingId(null);
    setStatus(bookingId, "confirmed");
    setNotice(
      result.ok
        ? { ok: true, message: result.message }
        : {
            ok: false,
            message: `Confirmed locally (demo) — backend said: ${result.message}`,
          },
    );
  }

  function setStatus(bookingId: string, status: MockBooking["status"]) {
    setBookings((current) =>
      current.map((booking) => (booking.id === bookingId ? { ...booking, status } : booking)),
    );
  }

  function submitNewGear(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dailyRateDollars = Number.parseFloat(draft.dailyRateDollars);
    if (draft.title.trim().length < 3) {
      setDraftError("Give the listing a title of at least 3 characters.");
      return;
    }
    if (!Number.isFinite(dailyRateDollars) || dailyRateDollars <= 0) {
      setDraftError("Enter a valid daily rate greater than $0.");
      return;
    }

    const newItem: MockItem = {
      id: `item-new-${items.length + 1}`,
      title: draft.title.trim(),
      category: draft.category,
      location: owner.name ? "Your city" : "Local",
      dailyRateCents: Math.round(dailyRateDollars * 100),
      description: draft.description.trim() || "No description yet.",
      condition: "New listing",
      specs: [],
      emoji: "🏷️",
      imageClass: "from-fuchsia-600 via-purple-800 to-slate-900",
      ownerId: owner.id,
      rating: 5,
      reviewCount: 0,
    };

    setItems((current) => [...current, newItem]);
    setDraft(emptyDraft);
    setDraftError(null);
    setModalOpen(false);
  }

  return (
    <div className="space-y-10">
      {/* Summary stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Pending Requests</p>
          <p className="mt-1 text-3xl font-bold text-amber-600">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Waiting on your decision
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Active Rentals</p>
          <p className="mt-1 text-3xl font-bold text-emerald-600">
            {stats.active}
          </p>
          <p className="mt-1 text-xs text-slate-400">Confirmed and upcoming</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Total Earnings</p>
          <p className="mt-1 text-3xl font-bold text-slate-900">
            {formatMoney(stats.earnings)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Confirmed + completed bookings
          </p>
        </div>
      </section>

      {/* Incoming requests */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          Incoming Booking Requests
        </h2>
        {notice && (
          <p
            className={`rounded-lg px-3 py-2 text-sm font-medium ${
              notice.ok
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                : "bg-amber-50 text-amber-700 ring-1 ring-amber-600/20"
            }`}
          >
            {notice.message}
          </p>
        )}
        <div className="grid grid-cols-1 gap-4">
          {orderedRequests.map((booking) => {
            const item = itemById.get(booking.itemId);
            if (!item) return null;
            const isPending = booking.status === "pending";
            return (
              <article
                key={booking.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                    {booking.renterName
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-slate-900">
                      {booking.renterName} · {item.title}
                    </p>
                    <p className="text-sm text-slate-500">
                      {formatRange(booking.startDate, booking.endDate)} ·{" "}
                      {formatMoney(booking.totalPriceCents)} total
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3 lg:flex-row">
                  <StatusBadge status={booking.status} />
                  <button
                    type="button"
                    disabled={!isPending || confirmingBookingId === booking.id}
                    onClick={() => void handleConfirm(booking.id)}
                    className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {confirmingBookingId === booking.id ? "Confirming..." : "Confirm"}
                  </button>
                  <button
                    type="button"
                    disabled={!isPending}
                    onClick={() => setDecliningBookingId(booking.id)}
                    className="rounded-lg border border-red-200 px-3.5 py-1.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Decline
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Listed gear */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-slate-900">My Listed Gear</h2>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            + Add New Gear
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-linear-to-br text-2xl ${item.imageClass}`}
                aria-hidden
              >
                {item.emoji}
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="text-sm text-slate-500">
                  {item.category} · {formatMoney(item.dailyRateCents)}/day
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Add gear modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
            role="dialog"
            aria-modal="true"
            aria-label="Add new gear"
          >
            <h2 className="text-lg font-semibold text-slate-900">
              List new gear
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Mock form — wiring to a real create-listing action comes later.
            </p>

            <form
              onSubmit={submitNewGear}
              className="mt-4 space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="gear-title"
                  className="text-sm font-medium text-slate-700"
                >
                  Title
                </label>
                <input
                  id="gear-title"
                  type="text"
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({ ...draft, title: e.target.value })
                  }
                  placeholder="Sony A7 III Camera"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="gear-category"
                    className="text-sm font-medium text-slate-700"
                  >
                    Category
                  </label>
                  <select
                    id="gear-category"
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        category: e.target.value as GearCategory,
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {gearCategories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="gear-rate"
                    className="text-sm font-medium text-slate-700"
                  >
                    Daily rate ($)
                  </label>
                  <input
                    id="gear-rate"
                    type="number"
                    min="1"
                    step="0.5"
                    value={draft.dailyRateDollars}
                    onChange={(e) =>
                      setDraft({ ...draft, dailyRateDollars: e.target.value })
                    }
                    placeholder="25"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="gear-description"
                  className="text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="gear-description"
                  rows={3}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft({ ...draft, description: e.target.value })
                  }
                  placeholder="What's included, condition, pickup details..."
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>

              {draftError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 ring-1 ring-red-600/20">
                  {draftError}
                </p>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setModalOpen(false);
                    setDraftError(null);
                  }}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Add Listing
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={decliningBookingId !== null}
        title="Decline this request?"
        message="The renter will be notified that these dates are unavailable. This can't be undone."
        confirmLabel="Decline Request"
        cancelLabel="Keep Request"
        onConfirm={() => {
          if (decliningBookingId) setStatus(decliningBookingId, "cancelled");
          setDecliningBookingId(null);
        }}
        onCancel={() => setDecliningBookingId(null)}
      />
    </div>
  );
}
