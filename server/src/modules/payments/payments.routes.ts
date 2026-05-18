import { Router } from "express";
import { createCheckoutHandler } from "./payments.controller";
import { authMiddleware, roleMiddleware } from "../../middlewares/auth.middleware";
import { validate } from "../../middlewares/validate.middleware";
import { createCheckoutSchema } from "./payments.validation";

const router = Router();

router.post(
  "/checkout",
  authMiddleware,
  roleMiddleware("user", "admin"),
  validate(createCheckoutSchema),
  createCheckoutHandler
);

export default router;

