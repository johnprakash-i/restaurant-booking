import { z } from "zod";

const openingHourSchema = z.object({
  day: z.number().int().min(0).max(6),
  open: z.string().regex(/^\d{2}:\d{2}$/),
  close: z.string().regex(/^\d{2}:\d{2}$/),
  isClosed: z.boolean().optional()
});

const menuItemSchema = z.object({
  name: z.string().min(1),
  price: z.number().min(0),
  description: z.string().max(300).optional()
});

const baseRestaurantSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1200).optional(),
  cuisine: z.array(z.string().min(1)).min(1),
  priceRange: z.enum(["$", "$$", "$$$", "$$$$"]),
  images: z.array(z.string().url()).optional(),
  menu: z.array(menuItemSchema).optional(),
  location: z.object({
    coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
    address: z.string().min(3),
    city: z.string().min(2)
  }),
  openingHours: z.array(openingHourSchema).optional(),
  features: z.array(z.string()).optional(),
  capacity: z.number().int().min(1).max(500)
});

export const createRestaurantSchema = z.object({
  body: baseRestaurantSchema
});

export const updateRestaurantSchema = z.object({
  body: baseRestaurantSchema.partial()
});

export const addImageSchema = z.object({
  body: z.object({
    images: z.array(z.string().url()).min(1)
  })
});

