import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../utils/asyncHandler";
import { UserModel } from "../../models/user.model";
import { RestaurantModel } from "../../models/restaurant.model";
import { ReviewModel } from "../../models/review.model";
import { ReservationModel } from "../../models/reservation.model";
import { getPagination } from "../../utils/pagination";
import { recalculateRestaurantRating } from "../../services/review.service";

export const dashboardStats = asyncHandler(async (_req: Request, res: Response) => {
  const [users, restaurants, reservations, reviews, revenue] = await Promise.all([
    UserModel.countDocuments(),
    RestaurantModel.countDocuments(),
    ReservationModel.countDocuments(),
    ReviewModel.countDocuments(),
    ReservationModel.aggregate<{ total: number }>([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, total: { $sum: "$bookingFee" } } }
    ])
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      users,
      restaurants,
      reservations,
      reviews,
      revenue: revenue[0]?.total ?? 0
    }
  });
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, 20);
  const [items, total] = await Promise.all([
    UserModel.find().select("-password -refreshTokenHash").sort({ createdAt: -1 }).skip(skip).limit(limit),
    UserModel.countDocuments()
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

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await UserModel.findByIdAndUpdate(req.params.id, req.body, { new: true }).select("-password -refreshTokenHash");
  if (!user) {
    res.status(StatusCodes.NOT_FOUND).json({ success: false, message: "User not found" });
    return;
  }

  res.status(StatusCodes.OK).json({ success: true, data: user });
});

export const listRestaurants = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, 20);
  const [items, total] = await Promise.all([
    RestaurantModel.find().populate("owner", "name email").sort({ createdAt: -1 }).skip(skip).limit(limit),
    RestaurantModel.countDocuments()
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

export const updateRestaurantStatus = asyncHandler(async (req: Request, res: Response) => {
  const restaurant = await RestaurantModel.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true }
  );

  if (!restaurant) {
    res.status(StatusCodes.NOT_FOUND).json({ success: false, message: "Restaurant not found" });
    return;
  }

  res.status(StatusCodes.OK).json({ success: true, data: restaurant });
});

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, 20);
  const [items, total] = await Promise.all([
    ReviewModel.find()
      .populate("user", "name email")
      .populate("restaurant", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ReviewModel.countDocuments()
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

export const removeReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await ReviewModel.findByIdAndDelete(req.params.id);
  if (!review) {
    res.status(StatusCodes.NOT_FOUND).json({ success: false, message: "Review not found" });
    return;
  }

  await recalculateRestaurantRating(String(review.restaurant));
  res.status(StatusCodes.OK).json({ success: true, message: "Review removed" });
});

export const bookingAnalytics = asyncHandler(async (_req: Request, res: Response) => {
  const analytics = await ReservationModel.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 }
      }
    }
  ]);

  const perDay = await ReservationModel.aggregate([
    {
      $group: {
        _id: "$reservationDate",
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: -1 } },
    { $limit: 14 }
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      byStatus: analytics,
      recentDaily: perDay
    }
  });
});

