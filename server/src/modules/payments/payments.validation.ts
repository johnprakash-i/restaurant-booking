import { z } from "zod";

export const createCheckoutSchema = z.object({
  body: z.object({
    reservationId: z.string().min(1),
    successUrl: z.string().url(),
    cancelUrl: z.string().url()
  })
});

