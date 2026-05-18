import { Schema, Types, model } from "mongoose";

export type ReservationStatus = "pending" | "confirmed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface IReservation {
  user: Types.ObjectId;
  restaurant: Types.ObjectId;
  reservationDate: Date;
  time: string;
  guests: number;
  status: ReservationStatus;
  bookingFee: number;
  paymentStatus: PaymentStatus;
  stripeSessionId?: string;
  stripePaymentIntentId?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const reservationSchema = new Schema<IReservation>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    restaurant: { type: Schema.Types.ObjectId, ref: "Restaurant", required: true, index: true },
    reservationDate: { type: Date, required: true, index: true },
    time: { type: String, required: true },
    guests: { type: Number, required: true, min: 1, max: 20 },
    status: { type: String, enum: ["pending", "confirmed", "cancelled"], default: "pending", index: true },
    bookingFee: { type: Number, min: 0, default: 0 },
    paymentStatus: { type: String, enum: ["unpaid", "paid", "failed", "refunded"], default: "unpaid" },
    stripeSessionId: { type: String, index: true },
    stripePaymentIntentId: { type: String },
    notes: { type: String, trim: true, maxlength: 300 }
  },
  { timestamps: true }
);

reservationSchema.index(
  { user: 1, restaurant: 1, reservationDate: 1, time: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ["pending", "confirmed"] } }
  }
);

reservationSchema.index({ restaurant: 1, reservationDate: 1, time: 1, status: 1 });
reservationSchema.index({ user: 1, reservationDate: -1 });

export const ReservationModel = model<IReservation>("Reservation", reservationSchema);
