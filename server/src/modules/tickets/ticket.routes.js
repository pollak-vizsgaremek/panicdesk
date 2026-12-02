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

router.get(
  "/id/:id",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  ticketsController.getTicketById,
);

router.post(
  "/",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  ticketsController.createTicket,
);

router.patch(
  "/id/:id/status",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  ticketsController.updateTicketStatus,
);

router.delete(
  "/id/:id",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  ticketsController.deleteTicket,
);

export default router;
