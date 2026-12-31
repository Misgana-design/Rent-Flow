import { OwnerDashboard } from "@/presentation/components/owner-dashboard";
import {
  getBookingsForOwner,
  getMockUser,
  mockItems,
  MOCK_OWNER_ID,
} from "@/presentation/mocks/mock-data";

export default function OwnerPage() {
  const owner = getMockUser(MOCK_OWNER_ID);
  const ownedItems = mockItems.filter((item) => item.ownerId === MOCK_OWNER_ID);
  const ownerBookings = getBookingsForOwner(MOCK_OWNER_ID);

  if (!owner) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Owner Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review incoming requests and manage your listings, {owner.name.split(" ")[0]}.
        </p>
      </div>

      <OwnerDashboard bookings={ownerBookings} items={ownedItems} owner={owner} />
    </div>
  );
}
