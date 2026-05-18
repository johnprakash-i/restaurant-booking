import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../utils/asyncHandler";
import { getRecommendations } from "../../services/recommendation.service";

export const getRecommendationsHandler = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user?.userId;
  const data = await getRecommendations(userId);

  res.status(StatusCodes.OK).json({
    success: true,
    data
  });
});

