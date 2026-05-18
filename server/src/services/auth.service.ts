import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import { UserModel } from "../models/user.model";
import { ApiError } from "../utils/apiError";
import { AuthPayload, UserRole } from "../types/auth";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/token";

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export const sanitizeUser = (user: {
  _id: { toString(): string } | string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  isActive: user.isActive
});

export const registerUser = async (payload: RegisterInput) => {
  const exists = await UserModel.exists({ email: payload.email.toLowerCase() });
  if (exists) {
    throw new ApiError(StatusCodes.CONFLICT, "Email already in use");
  }

  const user = await UserModel.create({
    ...payload,
    email: payload.email.toLowerCase()
  });

  return user;
};

export const loginUser = async (email: string, password: string) => {
  const user = await UserModel.findOne({ email: email.toLowerCase() }).select("+password +refreshTokenHash");
  if (!user || !user.isActive) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid credentials");
  }

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid credentials");
  }

  const tokenPayload: AuthPayload = {
    userId: String(user._id),
    role: user.role
  };

  const accessToken = signAccessToken(tokenPayload);
  const refreshToken = signRefreshToken(tokenPayload);
  user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
  await user.save();

  return {
    user,
    accessToken,
    refreshToken
  };
};

export const refreshAccessToken = async (refreshToken: string) => {
  const tokenPayload = verifyRefreshToken(refreshToken);
  const user = await UserModel.findById(tokenPayload.userId).select("+refreshTokenHash");
  if (!user || !user.refreshTokenHash || !user.isActive) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid refresh token");
  }

  const matches = await bcrypt.compare(refreshToken, user.refreshTokenHash);
  if (!matches) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid refresh token");
  }

  const newPayload: AuthPayload = { userId: String(user._id), role: user.role };
  const accessToken = signAccessToken(newPayload);
  const newRefreshToken = signRefreshToken(newPayload);

  user.refreshTokenHash = await bcrypt.hash(newRefreshToken, 10);
  await user.save();

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user
  };
};

export const logoutUser = async (userId: string) => {
  await UserModel.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } });
};
