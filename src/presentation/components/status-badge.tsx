import type { MockBookingStatus } from "@/presentation/mocks/mock-data";

const badgeStyles: Record<MockBookingStatus, { container: string; dot: string; label: string }> = {
  pending: {
    container: "bg-amber-50 text-amber-700 ring-1 ring-amber-600/30",
    dot: "bg-amber-500",
    label: "Pending",
  },
  confirmed: {
    container: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/30",
    dot: "bg-emerald-500",
    label: "Confirmed",
  },
  cancelled: {
    container: "bg-gray-100 text-gray-500 ring-1 ring-gray-500/20",
    dot: "bg-gray-400",
    label: "Cancelled",
  },
  completed: {
    container: "bg-blue-50 text-blue-700 ring-1 ring-blue-600/30",
    dot: "bg-blue-500",
    label: "Completed",
  },
};

export function StatusBadge({ status }: { status: MockBookingStatus }) {
  const style = badgeStyles[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.container}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden />
      {style.label}
    </span>
  );
}
