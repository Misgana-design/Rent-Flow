import { BookingsDashboard } from "@/presentation/components/bookings-dashboard";
import {
  getBookingsForRenter,
  mockItems,
  MOCK_RENTER_ID,
} from "@/presentation/mocks/mock-data";

export default function BookingsPage() {
  const renterBookings = getBookingsForRenter(MOCK_RENTER_ID);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Bookings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track your rental requests, upcoming trips, and past bookings.
        </p>
      </div>

      <BookingsDashboard bookings={renterBookings} items={mockItems} />
    </div>
  );
}
