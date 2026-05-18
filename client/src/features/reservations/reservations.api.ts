import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../../services/api";
import { Reservation } from "../../types";

interface CreateReservationInput {
  restaurantId: string;
  date: string;
  time: string;
  guests: number;
  notes?: string;
  bookingFee?: number;
}

export const useReservationsQuery = () =>
  useQuery({
    queryKey: ["reservations"],
    queryFn: async () => api.get<Reservation[]>("/reservations")
  });

export const useCreateReservationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateReservationInput) => api.post<Reservation>("/reservations", payload),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["reservations"] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
    }
  });
};

export const useCancelReservationMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reservationId: string) => api.delete(`/reservations/${reservationId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reservations"] });
    }
  });
};

export const useCreateCheckoutMutation = () =>
  useMutation({
    mutationFn: async (payload: { reservationId: string; successUrl: string; cancelUrl: string }) =>
      api.post<{ checkoutUrl: string; sessionId: string }>("/payments/checkout", payload)
  });

