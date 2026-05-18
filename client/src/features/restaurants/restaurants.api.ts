import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { Restaurant, ApiResponse } from "../../types";

interface RestaurantFilters {
  q?: string;
  cuisine?: string;
  priceRange?: string;
  city?: string;
  minRating?: number;
  features?: string;
  page?: number;
  limit?: number;
}

export const useRestaurantsQuery = (filters: RestaurantFilters) =>
  useQuery({
    queryKey: ["restaurants", filters],
    queryFn: async () => {
      return api.get<Restaurant[]>("/restaurants", filters);
    }
  });

export const useRestaurantQuery = (id?: string) =>
  useQuery({
    queryKey: ["restaurant", id],
    enabled: Boolean(id),
    queryFn: async () => {
      return api.get<Restaurant>(`/restaurants/${id}`);
    }
  });

export const useAvailabilityQuery = (restaurantId?: string, date?: string, time?: string) =>
  useQuery({
    queryKey: ["availability", restaurantId, date, time],
    enabled: Boolean(restaurantId && date && time),
    refetchInterval: 30_000,
    queryFn: async () => {
      return api.get<{ capacity: number; reserved: number; available: number; slotsBooked: number }>(
        `/restaurants/${restaurantId}/availability`,
        { date, time }
      );
    }
  });

export const useRecommendationsQuery = () =>
  useQuery({
    queryKey: ["recommendations"],
    queryFn: async () => {
      return api.get<{ personalized: Restaurant[]; popular: Restaurant[] }>("/recommendations");
    }
  });

export const useCreateRestaurantMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Restaurant>) => api.post<Restaurant>("/restaurants", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    }
  });
};

export const useMyRestaurantsQuery = (enabled = true) =>
  useQuery({
    queryKey: ["my-restaurants"],
    enabled,
    queryFn: async () => api.get<Restaurant[]>("/restaurants/me/list")
  });
