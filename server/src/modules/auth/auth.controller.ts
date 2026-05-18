import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { asyncHandler } from "../../utils/asyncHandler";
import { logoutUser, refreshAccessToken, registerUser, sanitizeUser, loginUser } from "../../services/auth.service";
import { refreshCookieOptions } from "../../utils/token";
import { ApiError } from "../../utils/apiError";

const REFRESH_COOKIE = "refreshToken";

export const register = asyncHandler(async (req: Request, res: Response) => {
  const user = await registerUser(req.body);

  res.status(StatusCodes.CREATED).json({
    success: true,
    message: "Registration successful",
    data: sanitizeUser(user)
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body.email, req.body.password);
  res.cookie(REFRESH_COOKIE, refreshToken, refreshCookieOptions);

  res.status(StatusCodes.OK).json({
    success: true,
    message: "Login successful",
    data: {
      user: sanitizeUser(user),
      accessToken
    }
  });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const refreshToken = req.cookies?.[REFRESH_COOKIE] ?? req.body?.refreshToken;
  if (!refreshToken) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Refresh token required");
  }

  const { accessToken, refreshToken: nextRefreshToken, user } = await refreshAccessToken(refreshToken);
  res.cookie(REFRESH_COOKIE, nextRefreshToken, refreshCookieOptions);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      accessToken,
      user: sanitizeUser(user)
    }
  });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  if (req.user?.userId) {
    await logoutUser(req.user.userId);
  }

  res.clearCookie(REFRESH_COOKIE);
  res.status(StatusCodes.OK).json({
    success: true,
    message: "Logout successful"
  });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: req.user
  });
});
