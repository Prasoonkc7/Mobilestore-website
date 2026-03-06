import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import productRoutes from "./routes/products.js";
import checkoutRoutes from "./routes/checkout.js";
import authRoutes from "./routes/auth.js";
import userRoutes from "./routes/users.js";
import adminRoutes from "./routes/admin.js";
import chatRoutes from "./routes/chat.js";
import { apiLimiter, helmetMiddleware, sanitizationMiddleware } from "./middleware/security.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173"
  })
);
app.use(helmetMiddleware);
app.use(apiLimiter);
app.use(express.json());
app.use(sanitizationMiddleware);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/products", productRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/chat", chatRoutes);

app.listen(port, () => {
  console.log(`MobileStore API listening on port ${port}`);
});