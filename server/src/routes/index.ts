import { Router } from "express";
import authRoutes from "../modules/auth/auth.routes";
import restaurantRoutes from "../modules/restaurants/restaurants.routes";
import reservationRoutes from "../modules/reservations/reservations.routes";
import reviewRoutes from "../modules/reviews/reviews.routes";
import adminRoutes from "../modules/admin/admin.routes";
import recommendationRoutes from "../modules/recommendations/recommendations.routes";
import paymentRoutes from "../modules/payments/payments.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/restaurants", restaurantRoutes);
router.use("/reservations", reservationRoutes);
router.use("/reviews", reviewRoutes);
router.use("/admin", adminRoutes);
router.use("/recommendations", recommendationRoutes);
router.use("/payments", paymentRoutes);

export default router;

