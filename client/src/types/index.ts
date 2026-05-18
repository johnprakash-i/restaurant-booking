export type UserRole = "user" | "owner" | "admin";

export interface User {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  isActive?: boolean;
}

export interface Restaurant {
  _id: string;
  owner: string;
  name: string;
  description?: string;
  cuisine: string[];
  priceRange: "$" | "$$" | "$$$" | "$$$$";
  images: string[];
  location: {
    coordinates: [number, number];
    address: string;
    city: string;
  };
  features: string[];
  ratingAverage: number;
  ratingCount: number;
  reservationsCount: number;
  capacity: number;
  isActive?: boolean;
}

export interface Reservation {
  _id: string;
  restaurant: Restaurant;
  user: User;
  reservationDate: string;
  time: string;
  guests: number;
  status: "pending" | "confirmed" | "cancelled";
  bookingFee: number;
  paymentStatus: "unpaid" | "paid" | "failed" | "refunded";
}

export interface Review {
  _id: string;
  user: User;
  restaurant: string;
  rating: number;
  text: string;
  images: string[];
  ownerReply?: {
    text: string;
    repliedAt: string;
  };
  createdAt: string;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
