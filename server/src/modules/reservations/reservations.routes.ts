import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createReservationSchema, updateReservationSchema } from "./reservations.validation";
import {
  cancelReservationHandler,
  createReservationHandler,
  listReservationsHandler,
  updateReservationHandler
} from "./reservations.controller";

const router = Router();

router.use(authMiddleware);
router.get("/", listReservationsHandler);
router.post("/", roleMiddleware("user", "admin"), validate(createReservationSchema), createReservationHandler);
router.patch("/:id", roleMiddleware("user", "owner", "admin"), validate(updateReservationSchema), updateReservationHandler);
router.delete("/:id", roleMiddleware("user", "owner", "admin"), cancelReservationHandler);

export default router;

