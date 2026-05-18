import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ReviewModel } from "../../models/review.model";
import { recalculateRestaurantRating } from "../../services/review.service";
import { RestaurantModel } from "../../models/restaurant.model";
import { getPagination } from "../../utils/pagination";

export const createReview = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const exists = await ReviewModel.exists({
    user: req.user.userId,
    restaurant: req.body.restaurantId
  });
  if (exists) {
    throw new ApiError(StatusCodes.CONFLICT, "You already reviewed this restaurant");
  }

  const review = await ReviewModel.create({
    user: req.user.userId,
    restaurant: req.body.restaurantId,
    rating: req.body.rating,
    text: req.body.text,
    images: req.body.images ?? []
  });

  await recalculateRestaurantRating(req.body.restaurantId);
  res.status(StatusCodes.CREATED).json({ success: true, data: review });
});

export const listRestaurantReviews = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit, skip } = getPagination(req, 8);
  const [items, total] = await Promise.all([
    ReviewModel.find({ restaurant: req.params.restaurantId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ReviewModel.countDocuments({ restaurant: req.params.restaurantId })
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

export const updateReview = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const review = await ReviewModel.findById(req.params.id);
  if (!review) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Review not found");
  }

  if (req.user.role !== "admin" && String(review.user) !== req.user.userId) {
    throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
  }

  Object.assign(review, req.body);
  await review.save();
  await recalculateRestaurantRating(String(review.restaurant));

  res.status(StatusCodes.OK).json({ success: true, data: review });
});

export const deleteReview = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const review = await ReviewModel.findById(req.params.id);
  if (!review) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Review not found");
  }

  if (req.user.role !== "admin" && String(review.user) !== req.user.userId) {
    throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
  }

  await ReviewModel.findByIdAndDelete(req.params.id);
  await recalculateRestaurantRating(String(review.restaurant));
  res.status(StatusCodes.OK).json({ success: true, message: "Review removed" });
});

export const replyToReview = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const review = await ReviewModel.findById(req.params.id);
  if (!review) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Review not found");
  }

  const restaurant = await RestaurantModel.findById(review.restaurant).select("owner");
  if (!restaurant) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Restaurant not found");
  }

  const isOwner = String(restaurant.owner) === req.user.userId;
  if (!isOwner && req.user.role !== "admin") {
    throw new ApiError(StatusCodes.FORBIDDEN, "Only owner can reply");
  }

  review.ownerReply = {
    text: req.body.text,
    repliedAt: new Date()
  };
  await review.save();

  res.status(StatusCodes.OK).json({ success: true, data: review });
});

