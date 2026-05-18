import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createReviewSchema, ownerReplySchema, updateReviewSchema } from "./reviews.validation";
import {
  createReview,
  deleteReview,
  listRestaurantReviews,
  replyToReview,
  updateReview
} from "./reviews.controller";

const router = Router();

router.get("/restaurant/:restaurantId", listRestaurantReviews);
router.post("/", authMiddleware, roleMiddleware("user", "admin"), validate(createReviewSchema), createReview);
router.patch("/:id", authMiddleware, validate(updateReviewSchema), updateReview);
router.delete("/:id", authMiddleware, deleteReview);
router.post("/:id/reply", authMiddleware, roleMiddleware("owner", "admin"), validate(ownerReplySchema), replyToReview);

export default router;

