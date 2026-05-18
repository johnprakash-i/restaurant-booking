import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  cancelReservation,
  createReservation,
  getReservations,
  updateReservation
} from "../../services/reservation.service";
import { ApiError } from "../../utils/apiError";

export const createReservationHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const reservation = await createReservation(req.user.userId, req.body);
  res.status(StatusCodes.CREATED).json({
    success: true,
    data: reservation
  });
});

export const listReservationsHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);

  const data = await getReservations({
    userId: req.user.userId,
    role: req.user.role,
    page,
    limit
  });

  res.status(StatusCodes.OK).json({
    success: true,
    data: data.items,
    meta: data.meta
  });
});

export const updateReservationHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const reservation = await updateReservation({
    reservationId: req.params.id,
    userId: req.user.userId,
    role: req.user.role,
    ...req.body
  });

  res.status(StatusCodes.OK).json({
    success: true,
    data: reservation
  });
});

export const cancelReservationHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const reservation = await cancelReservation(req.params.id, req.user.userId, req.user.role);
  res.status(StatusCodes.OK).json({
    success: true,
    data: reservation
  });
});
