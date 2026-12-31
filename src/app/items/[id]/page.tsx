import { notFound } from "next/navigation";

import { BookingForm } from "@/presentation/components/booking-form";
import { formatMoney } from "@/presentation/lib/format";
import {
  getBusyRangesForItem,
  getMockItem,
  getMockUser,
  mockItems,
  MOCK_RENTER_ID,
} from "@/presentation/mocks/mock-data";

export function generateStaticParams() {
  return mockItems.map((item) => ({ id: item.id }));
}

export default async function ItemDetailPage(props: PageProps<"/items/[id]">) {
  const { id } = await props.params;
  const item = getMockItem(id);
  if (!item) notFound();

  const owner = getMockUser(item.ownerId);
  const busyRanges = getBusyRangesForItem(item.id);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_380px]">
      <div className="space-y-8">
        <div>
          <p className="text-sm font-medium text-indigo-600">{item.category}</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
            {item.title}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            📍 {item.location} · ⭐ {item.rating.toFixed(1)} ({item.reviewCount}{" "}
            reviews)
          </p>
        </div>

        {/* Photo gallery (mock placeholders) */}
        <div className="grid grid-cols-4 grid-rows-2 gap-3">
          <div
            className={`col-span-4 row-span-2 flex h-80 items-center justify-center rounded-2xl bg-linear-to-br text-7xl ${item.imageClass}`}
            aria-label={`${item.title} main photo`}
          >
            {item.emoji}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-3">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className={`flex h-24 items-center justify-center rounded-xl bg-linear-to-br text-3xl opacity-80 ${item.imageClass}`}
              aria-hidden
            >
              {item.emoji}
            </div>
          ))}
          <div className="flex h-24 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-400">
            +{item.specs.length} photos
          </div>
        </div>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            About this gear
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            {item.description}
          </p>
        </section>

        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Specs &amp; condition
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Condition:{" "}
              <span className="font-medium text-slate-800">
                {item.condition}
              </span>
            </p>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-600">
              {item.specs.map((spec) => (
                <li key={spec} className="flex items-start gap-2">
                  <span className="mt-0.5 text-emerald-600">✓</span>
                  {spec}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Meet the owner
            </h2>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {owner?.initials ?? "NA"}
              </span>
              <div>
                <p className="font-semibold text-slate-900">
                  {owner?.name ?? "RentFlow owner"}
                </p>
                <p className="text-xs text-slate-500">
                  Joined 2024 · Typically replies within an hour
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm text-slate-600">
              Every booking is owner-approved, so you always know exactly whose
              gear you are picking up.
            </p>
          </div>
        </section>
      </div>

      {/* Sticky booking card */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <BookingForm
          itemId={item.id}
          renterId={MOCK_RENTER_ID}
          dailyRateCents={item.dailyRateCents}
          busyRanges={busyRanges}
          mockMode
        />
        <p className="mt-3 px-1 text-center text-xs text-slate-400">
          Rate shown: {formatMoney(item.dailyRateCents)}/day · mock checkout, no
          payment taken.
        </p>
      </div>
    </div>
  );
}
