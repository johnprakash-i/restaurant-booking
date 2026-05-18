import { Schema, model, Types } from "mongoose";

interface OpeningHour {
  day: number;
  open: string;
  close: string;
  isClosed?: boolean;
}

interface MenuItem {
  name: string;
  price: number;
  description?: string;
}

export interface IRestaurant {
  owner: Types.ObjectId;
  name: string;
  description?: string;
  cuisine: string[];
  priceRange: "$" | "$$" | "$$$" | "$$$$";
  images: string[];
  menu: MenuItem[];
  location: {
    type: "Point";
    coordinates: [number, number];
    address: string;
    city: string;
  };
  openingHours: OpeningHour[];
  features: string[];
  capacity: number;
  isActive: boolean;
  ratingAverage: number;
  ratingCount: number;
  reservationsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const openingHourSchema = new Schema<OpeningHour>(
  {
    day: { type: Number, required: true, min: 0, max: 6 },
    open: { type: String, required: true },
    close: { type: String, required: true },
    isClosed: { type: Boolean, default: false }
  },
  { _id: false }
);

const menuItemSchema = new Schema<MenuItem>(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    description: { type: String, trim: true }
  },
  { _id: false }
);

const restaurantSchema = new Schema<IRestaurant>(
  {
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 1200 },
    cuisine: [{ type: String, required: true, trim: true, index: true }],
    priceRange: { type: String, enum: ["$", "$$", "$$$", "$$$$"], required: true },
    images: [{ type: String, trim: true }],
    menu: { type: [menuItemSchema], default: [] },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point"
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (value: number[]) => value.length === 2
        }
      },
      address: { type: String, required: true },
      city: { type: String, required: true, index: true }
    },
    openingHours: { type: [openingHourSchema], default: [] },
    features: [{ type: String, trim: true, index: true }],
    capacity: { type: Number, required: true, min: 1, default: 20 },
    isActive: { type: Boolean, default: true, index: true },
    ratingAverage: { type: Number, default: 0, min: 0, max: 5, index: true },
    ratingCount: { type: Number, default: 0 },
    reservationsCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

restaurantSchema.index({ location: "2dsphere" });
restaurantSchema.index({ cuisine: 1, priceRange: 1, ratingAverage: -1 });

export const RestaurantModel = model<IRestaurant>("Restaurant", restaurantSchema);

