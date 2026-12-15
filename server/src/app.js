import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./modules/auth/auth.routes.js";
import userRoutes from "./modules/users/user.routes.js";
import categoryRoutes from "./modules/categories/category.routes.js";
import priorityRoutes from "./modules/priorities/priority.routes.js";
import ticketRoutes from "./modules/tickets/ticket.routes.js";
import messageRoutes from "./modules/messages/message.routes.js";
import statisticsRoutes from "./modules/statistics/statistics.routes.js";

import { notFoundHandler } from "./middleware/notFound.middleware.js";
import { errorHandler } from "./middleware/error.middleware.js";

const app = express();

// 1. GLOBAL MIDDLEWARE
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN,
    credentials: true, // enélkül a cookie nem megy át
  }),
);
app.use(express.json());
app.use(cookieParser());

// 2. ROUTES
app.use("/auth", authRoutes);
app.use("/users", userRoutes);
app.use("/categories", categoryRoutes);
app.use("/priorities", priorityRoutes);
app.use("/tickets", ticketRoutes);
app.use("/messages", messageRoutes);
app.use("/statistics", statisticsRoutes);

// 3. NOT FOUND
app.use(notFoundHandler);

// 4. ERROR HANDLER
app.use(errorHandler);

export default app;
