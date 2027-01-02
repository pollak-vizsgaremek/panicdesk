import express from "express";
import statisticsController from "./statistics.controller.js";
import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware.authenticate,
  authMiddleware.authorize("ADMIN"),
  statisticsController.getStatistics,
);

export default router;
