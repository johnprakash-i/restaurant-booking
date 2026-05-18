import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Stripe from "stripe";
import { asyncHandler } from "../../utils/asyncHandler";
import { ApiError } from "../../utils/apiError";
import { ReservationModel } from "../../models/reservation.model";
import { RestaurantModel } from "../../models/restaurant.model";
import { createCheckoutSession, stripe } from "../../services/stripe.service";
import { env } from "../../config/env";

export const createCheckoutHandler = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  const reservation = await ReservationModel.findById(req.body.reservationId).populate("restaurant", "name");
  if (!reservation) {
    throw new ApiError(StatusCodes.NOT_FOUND, "Reservation not found");
  }

  if (req.user.role !== "admin" && String(reservation.user) !== req.user.userId) {
    throw new ApiError(StatusCodes.FORBIDDEN, "You cannot pay for this reservation");
  }

  if (reservation.bookingFee <= 0) {
    throw new ApiError(StatusCodes.BAD_REQUEST, "No booking fee configured for this reservation");
  }

  const restaurant = await RestaurantModel.findById(reservation.restaurant).select("name");
  const session = await createCheckoutSession({
    reservationId: String(reservation._id),
    restaurantName: restaurant?.name ?? "Restaurant",
    bookingFee: reservation.bookingFee,
    successUrl: req.body.successUrl,
    cancelUrl: req.body.cancelUrl
  });

  reservation.stripeSessionId = session.id;
  await reservation.save();

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      checkoutUrl: session.url,
      sessionId: session.id
    }
  });
});

export const stripeWebhookHandler = async (req: Request, res: Response): Promise<void> => {
  const signature = req.headers["stripe-signature"];
  if (!signature) {
    res.status(StatusCodes.BAD_REQUEST).send("Missing stripe signature");
    return;
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(req.body, signature, env.STRIPE_WEBHOOK_SECRET);
  } catch (error) {
    res.status(StatusCodes.BAD_REQUEST).send(`Webhook signature verification failed: ${(error as Error).message}`);
    return;
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const reservationId = session.metadata?.reservationId;
    if (reservationId) {
      await ReservationModel.findByIdAndUpdate(reservationId, {
        paymentStatus: "paid",
        status: "confirmed",
        stripePaymentIntentId: String(session.payment_intent ?? "")
      });
    }
  }

  if (event.type === "checkout.session.async_payment_failed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const reservationId = session.metadata?.reservationId;
    if (reservationId) {
      await ReservationModel.findByIdAndUpdate(reservationId, {
        paymentStatus: "failed"
      });
    }
  }

  res.status(StatusCodes.OK).json({ received: true });
};

