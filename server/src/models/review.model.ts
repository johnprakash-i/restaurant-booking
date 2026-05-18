import { Schema, Types, model } from "mongoose";

export interface IReview {
  user: Types.ObjectId;
  restaurant: Types.ObjectId;
  rating: number;
  text: string;
  images: string[];
  ownerReply?: {
    text: string;
    repliedAt: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}

const ownerReplySchema = new Schema(
  {
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    repliedAt: { type: Date, required: true }
  },
  { _id: false }
);

const reviewSchema = new Schema<IReview>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    restaurant: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5, index: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    images: [{ type: String, trim: true }],
    ownerReply: { type: ownerReplySchema }
  },
  { timestamps: true }
);

reviewSchema.index({ restaurant: 1, createdAt: -1 });
reviewSchema.index({ user: 1, restaurant: 1 }, { unique: true });

export const ReviewModel = model<IReview>("Review", reviewSchema);

