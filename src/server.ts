import "dotenv/config";

import express from "express";
import session from "express-session";
import cookieParser from "cookie-parser";

import passport from "./config/passport.js";

import authRoutes from "./routes/auth.routes.js";
import loginRoutes from "./routes/login.routes";

import { authenticate } from "./middleware/auth.middleware.js";
import { RedisStore } from "connect-redis";
import { createClient } from "redis";

const app = express();

app.use(express.json());
app.use(cookieParser());

const sessionRedis = createClient({ url: process.env.REDIS_URL });
sessionRedis.on("error", (err) => console.error("Session Redis error:", err));
await sessionRedis.connect();

app.use(
  session({
    store: new RedisStore({
      client: sessionRedis,
      prefix: "oauth:sess:",
    }),
    name: "oauth.sid",
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 15 * 60 * 1000, // 15 minutes
    },
  }),
);

app.use(passport.initialize());

app.use("/auth", authRoutes);
app.use(loginRoutes);

app.get("/", (_req, res) => {
  res.send("Social Login Application");
});

app.get("/profile", authenticate, (req, res) => {
  res.json({
    message: "Authenticated successfully",
    userId: req.userId,
  });
});

const PORT = Number(process.env.PORT) || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
