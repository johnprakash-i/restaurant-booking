import { Router } from "express";
import { getRecommendationsHandler } from "./recommendations.controller";
import { optionalAuthMiddleware } from "../../middlewares/optional-auth.middleware";

const router = Router();

router.get("/", optionalAuthMiddleware, getRecommendationsHandler);

export default router;
