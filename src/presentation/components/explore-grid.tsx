"use client";

import { useMemo, useState } from "react";

import { GearCard } from "@/presentation/components/gear-card";
import { gearCategories, type MockItem } from "@/presentation/mocks/mock-data";

type CategoryFilter = "All" | (typeof gearCategories)[number];

const categoryFilters: CategoryFilter[] = ["All", ...gearCategories];

interface ExploreGridProps {
  items: MockItem[];
}

export function ExploreGrid({ items }: ExploreGridProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("All");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesQuery =
        needle === "" ||
        item.title.toLowerCase().includes(needle) ||
        item.location.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [items, query, category]);

  return (
    <section className="space-y-6">
      <div className="space-y-4">
        <div className="relative max-w-xl">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            🔍
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gear, categories, or cities..."
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-11 pr-4 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            aria-label="Search gear"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categoryFilters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setCategory(filter)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === category
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="font-medium text-slate-700">No gear matches your search</p>
          <p className="mt-1 text-sm text-slate-500">
            Try a different keyword or clear the category filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <GearCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </section>
  );
}
