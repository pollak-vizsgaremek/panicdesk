import express from "express";
import categoryController from "./category.controller.js";
// import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

router.get(
  "/",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  categoryController.getAllCategories,
);

router.post(
  "/",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  categoryController.createCategory,
);

router.delete(
  "/id/:id",
  // authMiddleware.authenticate,
  // authMiddleware.authorize("ADMIN"),
  categoryController.deleteCategory,
);

export default router;
