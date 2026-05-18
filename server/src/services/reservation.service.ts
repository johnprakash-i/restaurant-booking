import { FilterQuery, Types } from "mongoose";
import { StatusCodes } from "http-status-codes";
import { ReservationModel } from "../models/reservation.model";
import { RestaurantModel } from "../models/restaurant.model";
import { ApiError } from "../utils/apiError";

interface ReservationInput {
  restaurantId: string;
  date: string;
  time: string;
  guests: number;
  notes?: string;
  bookingFee?: number;
}

const normalizeDate = (date: string): Date => {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Invalid reservation date");
  }

  parsed.setUTCHours(0, 0, 0, 0);
  return parsed;
};

export const getSlotAvailability = async (restaurantId: string, date: string, time: string) => {
  const reservationDate = normalizeDate(date);
  const restaurant = await RestaurantModel.findById(restaurantId).select("capacity");
  if (!restaurant) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Restaurant not found");
  }

  const [bookedGuests, reservations] = await Promise.all([
    ReservationModel.aggregate<{ totalGuests: number }>([
      {
        $match: {
          restaurant: new Types.ObjectId(restaurantId),
          reservationDate,
          time,
          status: { $in: ["pending", "confirmed"] }
        }
      },
      { $group: { _id: null, totalGuests: { $sum: "$guests" } } }
    ]),
    ReservationModel.find({
      restaurant: restaurantId,
      reservationDate,
      time,
      status: { $in: ["pending", "confirmed"] }
    }).select("guests status createdAt")
  ]);

  const reserved = bookedGuests[0]?.totalGuests ?? 0;
  const available = Math.max(restaurant.capacity - reserved, 0);

  return {
    capacity: restaurant.capacity,
    reserved,
    available,
    slotsBooked: reservations.length
  };
};

export const createReservation = async (userId: string, input: ReservationInput) => {
  const restaurant = await RestaurantModel.findById(input.restaurantId).select("capacity isActive");
  if (!restaurant || !restaurant.isActive) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Restaurant not found");
  }

  const reservationDate = normalizeDate(input.date);
  const availability = await getSlotAvailability(input.restaurantId, input.date, input.time);

  if (availability.available < input.guests) {
    throw new ApiError(StatusCodes.CONFLICT, "Selected slot is not available for requested guests");
  }

  try {
    const reservation = await ReservationModel.create({
      user: userId,
      restaurant: input.restaurantId,
      reservationDate,
      time: input.time,
      guests: input.guests,
      notes: input.notes,
      bookingFee: input.bookingFee ?? 0
    });

    await RestaurantModel.findByIdAndUpdate(input.restaurantId, { $inc: { reservationsCount: 1 } });
    return reservation;
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      throw new ApiError(StatusCodes.CONFLICT, "Duplicate reservation for the same slot");
    }

    throw error;
  }
};

interface UpdateReservationInput {
  reservationId: string;
  userId: string;
  role: "user" | "owner" | "admin";
  date?: string;
  time?: string;
  guests?: number;
  notes?: string;
}

export const updateReservation = async (input: UpdateReservationInput) => {
  const reservation = await ReservationModel.findById(input.reservationId);
  if (!reservation) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Reservation not found");
  }

  if (input.role === "user" && String(reservation.user) !== input.userId) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You can only update your reservation");
  }

  if (reservation.status === "cancelled") {
    throw new ApiError(StatusCodes.BAD_REQUEST, "Cancelled reservation cannot be modified");
  }

  const nextDate = input.date ? normalizeDate(input.date) : reservation.reservationDate;
  const nextTime = input.time ?? reservation.time;
  const nextGuests = input.guests ?? reservation.guests;

  const availability = await getSlotAvailability(String(reservation.restaurant), nextDate.toISOString(), nextTime);
  const currentlyReserved = reservation.guests;
  const availableConsideringCurrent = availability.available + currentlyReserved;

  if (availableConsideringCurrent < nextGuests) {
    throw new ApiError(StatusCodes.CONFLICT, "Updated reservation exceeds available capacity");
  }

  reservation.reservationDate = nextDate;
  reservation.time = nextTime;
  reservation.guests = nextGuests;
  if (input.notes !== undefined) {
    reservation.notes = input.notes;
  }

  await reservation.save();
  return reservation;
};

export const cancelReservation = async (reservationId: string, userId: string, role: "user" | "owner" | "admin") => {
  const reservation = await ReservationModel.findById(reservationId);
  if (!reservation) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Reservation not found");
  }

  if (role === "user" && String(reservation.user) !== userId) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You can only cancel your reservation");
  }

  if (reservation.status === "cancelled") {
    return reservation;
  }

  reservation.status = "cancelled";
  await reservation.save();
  return reservation;
};

interface ReservationListInput {
  role: "user" | "owner" | "admin";
  userId: string;
  page: number;
  limit: number;
}

export const getReservations = async ({ role, userId, page, limit }: ReservationListInput) => {
  const skip = (page - 1) * limit;
  const query: FilterQuery<Record<string, unknown>> = {};

  if (role === "user") {
    query.user = userId;
  }

  if (role === "owner") {
    const ownerRestaurants = await RestaurantModel.find({ owner: userId }).select("_id");
    query.restaurant = { $in: ownerRestaurants.map((item) => item._id) };
  }

  const [items, total] = await Promise.all([
    ReservationModel.find(query)
      .populate("restaurant", "name images location.address")
      .populate("user", "name email")
      .sort({ reservationDate: -1, time: -1 })
      .skip(skip)
      .limit(limit),
    ReservationModel.countDocuments(query)
  ]);

  return {
    items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
};
