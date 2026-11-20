import express from "express";
import userController from "./user.controller.js";

const router = express.Router();

router.get("/", userController.getAllUsers);
router.get("/id/:id", userController.getUserById);
router.patch("/id/:id/role", userController.updateUserRole);
router.delete("/id/:id", userController.deleteUser);

export default router;
