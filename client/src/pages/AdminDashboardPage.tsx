import { Button } from "../components/Button";
import { SectionHeader } from "../components/SectionHeader";
import {
  useAdminDashboardQuery,
  useAdminRestaurantsQuery,
  useAdminReviewsQuery,
  useAdminUsersQuery,
  useToggleRestaurantMutation
} from "../features/admin/admin.api";
import { api } from "../services/api";

const AdminDashboardPage = () => {
  const statsQuery = useAdminDashboardQuery();
  const usersQuery = useAdminUsersQuery();
  const restaurantsQuery = useAdminRestaurantsQuery();
  const reviewsQuery = useAdminReviewsQuery();
  const toggleRestaurantMutation = useToggleRestaurantMutation();

  const stats = statsQuery.data?.data;
  const users = usersQuery.data?.data ?? [];
  const restaurants = restaurantsQuery.data?.data ?? [];
  const reviews = reviewsQuery.data?.data ?? [];

  return (
    <div className="container-app space-y-10 py-10">
      <SectionHeader title="Admin Dashboard" subtitle="Moderate platform entities and monitor booking analytics." />

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Users", value: stats?.users ?? 0 },
          { label: "Restaurants", value: stats?.restaurants ?? 0 },
          { label: "Reservations", value: stats?.reservations ?? 0 },
          { label: "Reviews", value: stats?.reviews ?? 0 },
          { label: "Revenue", value: `$${(stats?.revenue ?? 0).toFixed(2)}` }
        ].map((item) => (
          <article key={item.label} className="glass rounded-2xl p-4">
            <p className="text-xs uppercase tracking-wide text-fog/65">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold text-white">{item.value}</p>
          </article>
        ))}
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-white">Users</h3>
        <div className="glass overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-white/10 text-fog/70">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id ?? user._id ?? user.email} className="border-b border-white/5">
                  <td className="px-4 py-3 text-white">{user.name}</td>
                  <td className="px-4 py-3 text-fog/75">{user.email}</td>
                  <td className="px-4 py-3 text-fog/75">{user.role}</td>
                  <td className="px-4 py-3 text-fog/75">{user.isActive ? "Active" : "Blocked"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-white">Restaurants</h3>
        <div className="grid gap-3">
          {restaurants.map((restaurant) => (
            <article key={restaurant._id} className="glass flex items-center justify-between rounded-2xl p-4">
              <div>
                <p className="font-medium text-white">{restaurant.name}</p>
                <p className="text-sm text-fog/70">{restaurant.location.city}</p>
              </div>
              <Button
                variant={restaurant.isActive ? "secondary" : "primary"}
                onClick={() =>
                  toggleRestaurantMutation.mutate({
                    id: restaurant._id,
                    isActive: !restaurant.isActive
                  })
                }
              >
                {restaurant.isActive ? "Disable" : "Enable"}
              </Button>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-white">Reviews Moderation</h3>
        <div className="grid gap-3">
          {reviews.slice(0, 8).map((review) => (
            <article key={review._id} className="glass rounded-2xl p-4">
              <p className="text-sm text-white">{review.text}</p>
              <div className="mt-3">
                <Button variant="secondary" onClick={() => api.delete(`/admin/reviews/${review._id}`)}>
                  Remove Review
                </Button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboardPage;
