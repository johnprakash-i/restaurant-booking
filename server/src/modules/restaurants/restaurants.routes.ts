import { Router } from "express";
import {
  addRestaurantImages,
  createRestaurant,
  getAvailability,
  getMyRestaurants,
  getRestaurantById,
  getRestaurants,
  updateRestaurant
} from "./restaurants.controller";
import { authMiddleware, roleMiddleware } from "../../middlewares/auth.middleware";
import { optionalAuthMiddleware } from "../../middlewares/optional-auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { addImageSchema, createRestaurantSchema, updateRestaurantSchema } from "./restaurants.validation";

const router = Router();

router.get("/", optionalAuthMiddleware, getRestaurants);
router.get("/me/list", authMiddleware, roleMiddleware("owner", "admin"), getMyRestaurants);
router.get("/:id", getRestaurantById);
router.get("/:id/availability", getAvailability);
router.post("/", authMiddleware, roleMiddleware("owner", "admin"), validate(createRestaurantSchema), createRestaurant);
router.patch("/:id", authMiddleware, roleMiddleware("owner", "admin"), validate(updateRestaurantSchema), updateRestaurant);
router.post("/:id/images", authMiddleware, roleMiddleware("owner", "admin"), validate(addImageSchema), addRestaurantImages);

export default router;
