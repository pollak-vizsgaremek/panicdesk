import express from "express";
import ticketsController from "./tickets.controller.js";
import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  ticketsController.getAllTickets,
);

router.post(
  "/",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  ticketsController.createTicket,
);

export default router;
