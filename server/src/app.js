import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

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

// 3. NOT FOUND

// 4. ERROR HANDLER

export default app;
