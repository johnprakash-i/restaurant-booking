import { Router } from "express";
import {
  bookingAnalytics,
  dashboardStats,
  listRestaurants,
  listReviews,
  listUsers,
  removeReview,
  updateRestaurantStatus,
  updateUser
} from "./admin.controller";
import { authMiddleware, roleMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { updateRestaurantStatusSchema, updateUserSchema } from "./admin.validation";

const router = Router();

router.use(authMiddleware, roleMiddleware("admin"));

router.get("/dashboard", dashboardStats);
router.get("/analytics/bookings", bookingAnalytics);
router.get("/users", listUsers);
router.patch("/users/:id", validate(updateUserSchema), updateUser);
router.get("/restaurants", listRestaurants);
router.patch("/restaurants/:id/status", validate(updateRestaurantStatusSchema), updateRestaurantStatus);
router.get("/reviews", listReviews);
router.delete("/reviews/:id", removeReview);

export default router;

