import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { Review } from "../../types";

export const useRestaurantReviewsQuery = (restaurantId?: string) =>
  useQuery({
    queryKey: ["reviews", restaurantId],
    enabled: Boolean(restaurantId),
    queryFn: async () => api.get<Review[]>(`/reviews/restaurant/${restaurantId}`)
  });

export const useCreateReviewMutation = (restaurantId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { rating: number; text: string; images?: string[] }) =>
      api.post<Review>("/reviews", {
        restaurantId,
        ...payload
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", restaurantId] });
      queryClient.invalidateQueries({ queryKey: ["restaurant", restaurantId] });
    }
  });
};

export const useReplyReviewMutation = (restaurantId?: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { reviewId: string; text: string }) =>
      api.post(`/reviews/${payload.reviewId}/reply`, {
        text: payload.text
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", restaurantId] });
    }
  });
};

