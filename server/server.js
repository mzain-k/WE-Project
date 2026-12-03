import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import matchRoutes from "./routes/matchRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

app.set("trust proxy", 1);

app.use(helmet());

const allowedOrigins = process.env.CLIENT_URL.split(",").map((origin) => {
  return origin.trim();
});

app.use(
  cors({
    origin: allowedOrigins,
  }),
);

app.use(express.json());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
});

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
  });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api", matchRoutes);
app.use("/api/admin", adminRoutes);

connectDB().then(() => {
  app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
  });
});