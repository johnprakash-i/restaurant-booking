import { FormEvent, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { SectionHeader } from "../components/SectionHeader";
import { Select } from "../components/Select";
import { useAvailabilityQuery, useRestaurantQuery } from "../features/restaurants/restaurants.api";
import { useCreateCheckoutMutation, useCreateReservationMutation } from "../features/reservations/reservations.api";

const BookingPage = () => {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [date, setDate] = useState(today);
  const [time, setTime] = useState("19:00");
  const [guests, setGuests] = useState(2);
  const [notes, setNotes] = useState("");
  const [latestReservationId, setLatestReservationId] = useState<string | null>(null);

  const restaurantQuery = useRestaurantQuery(restaurantId);
  const availabilityQuery = useAvailabilityQuery(restaurantId, date, time);
  const createReservationMutation = useCreateReservationMutation();
  const checkoutMutation = useCreateCheckoutMutation();

  const reservationFee = 5;
  const available = availabilityQuery.data?.data.available ?? 0;
  const capacity = availabilityQuery.data?.data.capacity ?? 0;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!restaurantId) return;

    const response = await createReservationMutation.mutateAsync({
      restaurantId,
      date,
      time,
      guests,
      notes,
      bookingFee: reservationFee
    });

    setLatestReservationId(response.data._id);
  };

  const payNow = async () => {
    if (!latestReservationId) return;
    const response = await checkoutMutation.mutateAsync({
      reservationId: latestReservationId,
      successUrl: `${window.location.origin}/dashboard`,
      cancelUrl: window.location.href
    });

    if (response.data.checkoutUrl) {
      window.location.href = response.data.checkoutUrl;
    }
  };

  return (
    <div className="container-app grid gap-8 py-10 lg:grid-cols-[1fr_380px]">
      <section className="space-y-6">
        <SectionHeader
          title={`Book at ${restaurantQuery.data?.data.name ?? "Restaurant"}`}
          subtitle="Real-time availability updates every 30 seconds to minimize overbooking risk."
        />

        <form onSubmit={submit} className="glass grid gap-4 rounded-2xl p-5">
          <div className="grid gap-3 sm:grid-cols-3">
            <Input label="Date" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} />
            <Input label="Time" type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            <Input
              label="Guests"
              type="number"
              min={1}
              max={20}
              value={guests}
              onChange={(e) => setGuests(Number(e.target.value))}
            />
          </div>

          <label className="space-y-2">
            <span className="text-xs uppercase tracking-wide text-fog/70">Special Notes</span>
            <textarea
              className="h-24 w-full rounded-xl border border-white/10 bg-white/5 p-3 text-sm text-white focus:border-mint/50 focus:outline-none"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Birthday, dietary restrictions, seat preference..."
            />
          </label>

          <div>
            <Button type="submit" disabled={createReservationMutation.isPending || available < guests}>
              {createReservationMutation.isPending ? "Booking..." : "Confirm Reservation"}
            </Button>
          </div>
        </form>
      </section>

      <aside className="glass h-fit space-y-4 rounded-2xl p-5">
        <h3 className="text-lg font-semibold text-white">Availability</h3>
        <p className="text-sm text-fog/70">
          {availabilityQuery.isLoading
            ? "Checking slot..."
            : `${available} seats left out of ${capacity} for ${time} on ${date}`}
        </p>

        <div className="rounded-xl border border-white/10 bg-black/20 p-3">
          <p className="text-xs uppercase tracking-wide text-fog/65">Booking Fee</p>
          <p className="mt-1 text-xl font-semibold text-white">${reservationFee.toFixed(2)}</p>
          <p className="text-xs text-fog/60">Refund policy can be customized per restaurant policy.</p>
        </div>

        {latestReservationId ? (
          <Button onClick={payNow} className="w-full">
            Pay with Stripe
          </Button>
        ) : (
          <Select disabled label="Payment Status" value="pending">
            <option value="pending">Create reservation first</option>
          </Select>
        )}
      </aside>
    </div>
  );
};

export default BookingPage;

