import Stripe from "stripe";
import { env } from "../config/env";

export const stripe = new Stripe(env.STRIPE_SECRET_KEY);

interface CheckoutInput {
  reservationId: string;
  restaurantName: string;
  bookingFee: number;
  customerEmail?: string;
  successUrl: string;
  cancelUrl: string;
}

export const createCheckoutSession = async (input: CheckoutInput) => {
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    payment_method_types: ["card"],
    customer_email: input.customerEmail,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: Math.round(input.bookingFee * 100),
          product_data: {
            name: `Reservation fee - ${input.restaurantName}`
          }
        }
      }
    ],
    metadata: {
      reservationId: input.reservationId
    },
    success_url: input.successUrl,
    cancel_url: input.cancelUrl
  });

  return session;
};

