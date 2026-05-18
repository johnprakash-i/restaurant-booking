import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { Types } from "mongoose";
import { asyncHandler } from "../../utils/asyncHandler";
import { RestaurantModel } from "../../models/restaurant.model";
import { ApiError } from "../../utils/apiError";
import { getPagination } from "../../utils/pagination";
import { trackSearchHistory } from "../../services/recommendation.service";
import { getSlotAvailability } from "../../services/reservation.service";

export const createRestaurant = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const restaurant = await RestaurantModel.create({
    ...req.body,
    owner: req.user.userId,
    location: {
      type: "Point",
      coordinates: req.body.location.coordinates,
      address: req.body.location.address,
      city: req.body.location.city
    }
  });

  res.status(StatusCodes.CREATED).json({
    success: true,
    data: restaurant
  });
});

export const updateRestaurant = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const restaurant = await RestaurantModel.findById(req.params.id);
  if (!restaurant) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Restaurant not found");
  }

  const isOwner = String(restaurant.owner) === req.user.userId;
  const canEdit = req.user.role === "admin" || isOwner;
  if (!canEdit) {
    throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
  }

  Object.assign(restaurant, req.body);
  if (req.body.location) {
    restaurant.location = {
      type: "Point",
      coordinates: req.body.location.coordinates,
      address: req.body.location.address,
      city: req.body.location.city
    };
  }

  await restaurant.save();
  res.status(StatusCodes.OK).json({ success: true, data: restaurant });
});

export const addRestaurantImages = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const restaurant = await RestaurantModel.findById(req.params.id);
  if (!restaurant) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Restaurant not found");
  }

  const isOwner = String(restaurant.owner) === req.user.userId;
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
  }

  restaurant.images = [...restaurant.images, ...req.body.images];
  await restaurant.save();

  res.status(StatusCodes.OK).json({
    success: true,
    data: restaurant
  });
});

export const getRestaurants = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, 12);
  const {
    q,
    cuisine,
    priceRange,
    city,
    minRating,
    features,
    lng,
    lat,
    radius = "5000"
  } = req.query as Record<string, string>;

  const query: Record<string, unknown> = { isActive: true };

  if (q) {
    query.$or = [{ name: { $regex: q, $options: "i" } }, { description: { $regex: q, $options: "i" } }];
  }
  if (cuisine) {
    query.cuisine = { $in: cuisine.split(",").map((item) => item.trim()) };
  }
  if (priceRange) {
    query.priceRange = { $in: priceRange.split(",") };
  }
  if (city) {
    query["location.city"] = { $regex: city, $options: "i" };
  }
  if (minRating) {
    query.ratingAverage = { $gte: Number(minRating) };
  }
  if (features) {
    query.features = { $all: features.split(",").map((item) => item.trim()) };
  }
  if (lng && lat) {
    query.location = {
      $near: {
        $geometry: { type: "Point", coordinates: [Number(lng), Number(lat)] },
        $maxDistance: Number(radius)
      }
    };
  }

  if (req.user) {
    await trackSearchHistory({
      userId: req.user.userId,
      query: q,
      cuisine: cuisine?.split(",")[0],
      city
    });
  }

  const [items, total] = await Promise.all([
    RestaurantModel.find(query)
      .sort({ ratingAverage: -1, reservationsCount: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    RestaurantModel.countDocuments(query)
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: items,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

export const getRestaurantById = asyncHandler(async (req: Request, res: Response) => {
  const restaurant = await RestaurantModel.findById(req.params.id).populate("owner", "name email");
  if (!restaurant) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Restaurant not found");
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: restaurant
  });
});

export const getMyRestaurants = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const restaurants = await RestaurantModel.find({ owner: new Types.ObjectId(req.user.userId) }).sort({ createdAt: -1 });
  res.status(StatusCodes.OK).json({
    success: true,
    data: restaurants
  });
});

export const getAvailability = asyncHandler(async (req: Request, res: Response) => {
  const { date, time } = req.query as Record<string, string>;
  if (!date || !time) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "date and time are required");
  }

  const availability = await getSlotAvailability(req.params.id, date, time);
  res.status(StatusCodes.OK).json({
    success: true,
    data: availability
  });
});

