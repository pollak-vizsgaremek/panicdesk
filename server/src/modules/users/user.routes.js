import express from "express";
import userController from "./user.controller.js";
// import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  userController.getAllUsers,
);

router.get(
  "/id/:id",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  userController.getUserById,
);

router.patch(
  "/id/:id/role",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  userController.updateUserRole,
);

router.delete(
  "/id/:id",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  userController.deleteUser,
);

export default router;
