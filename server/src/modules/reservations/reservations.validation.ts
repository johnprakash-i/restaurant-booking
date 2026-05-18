import { z } from "zod";

const timeRegex = /^\d{2}:\d{2}$/;

export const createReservationSchema = z.object({
  body: z.object({
    restaurantId: z.string().min(1),
    date: z.string().min(8),
    time: z.string().regex(timeRegex),
    guests: z.number().int().min(1).max(20),
    notes: z.string().max(300).optional(),
    bookingFee: z.number().min(0).optional()
  })
});

export const updateReservationSchema = z.object({
  body: z.object({
    date: z.string().optional(),
    time: z.string().regex(timeRegex).optional(),
    guests: z.number().int().min(1).max(20).optional(),
    notes: z.string().max(300).optional()
  })
});

