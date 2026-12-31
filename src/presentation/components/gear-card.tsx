import Link from "next/link";

import { formatMoney } from "@/presentation/lib/format";
import type { MockItem } from "@/presentation/mocks/mock-data";

export function GearCard({ item }: { item: MockItem }) {
  return (
    <Link
      href={`/items/${item.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className={`relative flex h-44 items-center justify-center bg-gradient-to-br ${item.imageClass}`}
      >
        <span className="text-5xl drop-shadow-sm" aria-hidden>
          {item.emoji}
        </span>
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-slate-700">
          {item.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-1 font-semibold text-slate-900 group-hover:text-indigo-600">
          {item.title}
        </h3>
        <p className="text-sm text-slate-500">📍 {item.location}</p>
        <p className="text-sm text-slate-500">
          ⭐ {item.rating.toFixed(1)} ({item.reviewCount})
        </p>
        <div className="mt-auto pt-2">
          <span className="text-lg font-bold text-slate-900">
            {formatMoney(item.dailyRateCents)}
          </span>
          <span className="text-sm text-slate-500"> / day</span>
        </div>
      </div>
    </Link>
  );
}
