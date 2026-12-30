import express from "express";
import priorityController from "./priority.controller.js";
import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware.authenticate,
  authMiddleware.authorize("ADMIN", "USER"),
  priorityController.getAllPriorities,
);

router.post(
  "/",
  authMiddleware.authenticate,
  authMiddleware.authorize("ADMIN"),
  priorityController.createPriority,
);

router.delete(
  "/id/:id",
  authMiddleware.authenticate,
  authMiddleware.authorize("ADMIN"),
  priorityController.deletePriority,
);

export default router;
