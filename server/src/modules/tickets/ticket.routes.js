import express from "express";
import ticketsController from "./tickets.controller.js";

const router = express.Router();

router.get("/", ticketsController.getAllTickets);

router.post("/", ticketsController.createTicket);

export default router;
