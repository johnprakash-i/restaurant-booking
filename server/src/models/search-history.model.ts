import { Schema, Types, model } from "mongoose";

export interface ISearchHistory {
  user: Types.ObjectId;
  query?: string;
  cuisine?: string;
  city?: string;
  createdAt: Date;
  updatedAt: Date;
}

const searchHistorySchema = new Schema<ISearchHistory>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    query: { type: String, trim: true },
    cuisine: { type: String, trim: true },
    city: { type: String, trim: true }
  },
  { timestamps: true }
);

searchHistorySchema.index({ user: 1, createdAt: -1 });

export const SearchHistoryModel = model<ISearchHistory>("SearchHistory", searchHistorySchema);

