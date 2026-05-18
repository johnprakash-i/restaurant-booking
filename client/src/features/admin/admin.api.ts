import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { Restaurant, Review, User } from "../../types";

export const useAdminDashboardQuery = () =>
  useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () =>
      api.get<{ users: number; restaurants: number; reservations: number; reviews: number; revenue: number }>(
        "/admin/dashboard"
      )
  });

export const useAdminUsersQuery = () =>
  useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => api.get<User[]>("/admin/users")
  });

export const useAdminRestaurantsQuery = () =>
  useQuery({
    queryKey: ["admin-restaurants"],
    queryFn: async () => api.get<Restaurant[]>("/admin/restaurants")
  });

export const useAdminReviewsQuery = () =>
  useQuery({
    queryKey: ["admin-reviews"],
    queryFn: async () => api.get<Review[]>("/admin/reviews")
  });

export const useToggleRestaurantMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { id: string; isActive: boolean }) =>
      api.patch(`/admin/restaurants/${payload.id}/status`, { isActive: payload.isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-restaurants"] });
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    }
  });
};

