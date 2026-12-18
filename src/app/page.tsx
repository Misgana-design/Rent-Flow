// App Router page: renders a sample gear item and passes props to BookingForm.
import { BookingForm } from "@/presentation/components/booking-form";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-2xl p-8">
      <h1 className="text-2xl font-bold">RentFlow — Sony A7 Camera</h1>
      <p className="mt-1 text-sm text-gray-600">Daily rate: $25 / day</p>

      <div className="mt-6">
        <BookingForm
          itemId="item-sony-a7"
          renterId="user-demo-renter"
          dailyRateCents={2500}
        />
      </div>
    </main>
  );
}
