import bcrypt from "bcryptjs";
import { Schema, model } from "mongoose";
import { UserRole } from "../types/auth";

export interface IUser {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  refreshTokenHash?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: { type: String, enum: ["user", "owner", "admin"], default: "user" },
    refreshTokenHash: { type: String, select: false },
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

userSchema.pre("save", async function userPreSave(next) {
  if (!this.isModified("password")) {
    return next();
  }

  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.index({ email: 1 });

export const UserModel = model<IUser>("User", userSchema);
