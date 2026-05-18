import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";
import { useReservationsQuery, useCancelReservationMutation } from "../features/reservations/reservations.api";
import { useMyRestaurantsQuery } from "../features/restaurants/restaurants.api";
import { useAuth } from "../hooks/useAuth";
import { formatDate } from "../utils/format";

const UserDashboardPage = () => {
  const { user } = useAuth();
  const reservationsQuery = useReservationsQuery();
  const cancelMutation = useCancelReservationMutation();
  const myRestaurantsQuery = useMyRestaurantsQuery(user?.role === "owner" || user?.role === "admin");

  const reservations = reservationsQuery.data?.data ?? [];
  const myRestaurants = myRestaurantsQuery.data?.data ?? [];

  return (
    <div className="container-app space-y-10 py-10">
      <SectionHeader title="Dashboard" subtitle={`Welcome back, ${user?.name}. Manage reservations and activity here.`} />

      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-white">My Reservations</h3>
        {reservations.length === 0 ? (
          <EmptyState title="No reservations yet" description="Book a restaurant to see your upcoming reservations." />
        ) : (
          <div className="grid gap-3">
            {reservations.map((reservation) => (
              <article key={reservation._id} className="glass flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
                <div>
                  <p className="font-semibold text-white">{reservation.restaurant?.name}</p>
                  <p className="text-sm text-fog/70">
                    {formatDate(reservation.reservationDate)} at {reservation.time} for {reservation.guests} guests
                  </p>
                  <p className="text-xs uppercase tracking-wide text-fog/60">
                    {reservation.status} • Payment {reservation.paymentStatus}
                  </p>
                </div>
                {reservation.status !== "cancelled" ? (
                  <Button
                    variant="secondary"
                    onClick={() => cancelMutation.mutate(reservation._id)}
                    disabled={cancelMutation.isPending}
                  >
                    Cancel
                  </Button>
                ) : null}
              </article>
            ))}
          </div>
        )}
      </section>

      {(user?.role === "owner" || user?.role === "admin") && (
        <section className="space-y-4">
          <h3 className="text-lg font-semibold text-white">My Restaurants</h3>
          {myRestaurants.length === 0 ? (
            <EmptyState title="No restaurants yet" description="Create a restaurant profile to start receiving bookings." />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {myRestaurants.map((restaurant) => (
                <article key={restaurant._id} className="glass rounded-2xl p-4">
                  <p className="font-semibold text-white">{restaurant.name}</p>
                  <p className="text-sm text-fog/70">{restaurant.location.city}</p>
                  <p className="text-xs uppercase tracking-wide text-fog/60">
                    Rating {restaurant.ratingAverage.toFixed(1)} • {restaurant.ratingCount} reviews
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default UserDashboardPage;
