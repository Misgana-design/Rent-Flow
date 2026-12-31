import { ExploreGrid } from "@/presentation/components/explore-grid";
import { mockItems } from "@/presentation/mocks/mock-data";

export default function HomePage() {
  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900 px-6 py-14 text-center text-white sm:px-12 sm:py-20">
        <h1 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
          Rent the gear you need. Skip the purchase.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-sm text-slate-300 sm:text-base">
          Cameras, drones, audio kit, and camping gear from owners nearby. Book by the
          day, pay only for what you use.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium uppercase tracking-wide text-slate-400">
          <span>🔒 Verified renters &amp; owners</span>
          <span>📅 Instant date availability</span>
          <span>💬 Owner-approved bookings</span>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xl font-bold text-slate-900">Explore gear</h2>
        <p className="text-sm text-slate-500">
          {mockItems.length} listings available near you right now.
        </p>
      </section>

      <ExploreGrid items={mockItems} />
    </div>
  );
}
