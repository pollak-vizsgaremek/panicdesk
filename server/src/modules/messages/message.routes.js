import express from "express";
import messageController from "./message.controller.js";
import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

router.get(
  "/id/:ticketId",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  messageController.getMessagesByTicketId,
);

router.post(
  "/",
  authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  messageController.createMessage,
);

router.delete(
  "/id/:id",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN", "USER"),
  // authMiddleware.authorize(["ADMIN", "USER"]),
  messageController.deleteMessage,
);

export default router;
