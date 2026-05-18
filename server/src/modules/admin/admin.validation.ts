import { z } from "zod";

export const updateUserSchema = z.object({
  body: z.object({
    isActive: z.boolean().optional(),
    role: z.enum(["user", "owner", "admin"]).optional()
  })
});

export const updateRestaurantStatusSchema = z.object({
  body: z.object({
    isActive: z.boolean()
  })
});

