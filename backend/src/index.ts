import "dotenv/config";
import compression from "compression";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import {
  apiRateLimit,
  cookieParserMiddleware,
  corsMiddleware,
  helmetMiddleware,
  loginRateLimit,
  refreshRateLimit,
} from "./middleware/security";
import authRouter from "./routes/auth.routes";
import keysRouter from "./routes/keys.routes";
import statsRouter from "./routes/stats.routes";
import auditRouter from "./routes/audit.routes";
import healthRouter from "./routes/health.routes";
import { getPort, isProduction, isTest } from "./config/env";

const app = express();

// Trust first proxy only (nginx/Docker) so req.ip reflects the real client IP for rate limiting.
app.set("trust proxy", 1);

// Applies security and parsing middleware in a strict order.
app.use(compression());
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(cookieParserMiddleware);
app.use(express.json());
app.use("/api", apiRateLimit);

// Applies login-specific rate limiting only on the login endpoint.
app.use("/api/auth/login", loginRateLimit);
// Refresh endpoint gets its own tighter limit — 10 req/min vs the general 100 req/min.
app.use("/api/auth/refresh", refreshRateLimit);

// Mounts API routes.
app.use("/api/auth", authRouter);
app.use("/api/keys", keysRouter);
app.use("/api/stats", statsRouter);
app.use("/api/audit", auditRouter);
app.use("/api/health", healthRouter);

// Handles unknown routes with a consistent 404 response.
app.use((_req: Request, res: Response) => {
  return res.status(404).json({ error: "Not found" });
});

// Handles unexpected runtime errors with a generic 500 response.
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  const isDev = !isProduction();
  return res.status(500).json({
    error: "Internal server error",
    ...(isDev && { message: err.message }),
  });
});

const port = getPort();
if (!isTest()) {
  app.listen(port, () => {
    // Logs startup info for local development and troubleshooting.
    console.log(`Backend API listening on port ${port}`);
  });
}

export { app };
