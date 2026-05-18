import { z } from "zod";

export const createReviewSchema = z.object({
  body: z.object({
    restaurantId: z.string().min(1),
    rating: z.number().int().min(1).max(5),
    text: z.string().min(3).max(2000),
    images: z.array(z.string().url()).optional()
  })
});

export const updateReviewSchema = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5).optional(),
    text: z.string().min(3).max(2000).optional(),
    images: z.array(z.string().url()).optional()
  })
});

export const ownerReplySchema = z.object({
  body: z.object({
    text: z.string().min(2).max(1000)
  })
});

