import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import type { RequestHandler } from "express";
import type { CorsOptions } from "cors";
import { isTest } from "../config/env";

// Explicit CSP pinned to known-safe directives — avoids implicit default drift on helmet upgrades.
export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameSrc: ["'none'"],
      imgSrc: ["'self'", "data:"],
    },
  },
});

const defaultAllowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://localhost:3003",
];

const configuredAllowedOrigins = (process.env.FRONTEND_URL ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  ...defaultAllowedOrigins,
  ...configuredAllowedOrigins,
]);

const corsOptions: CorsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`CORS origin not allowed: ${origin}`));
  },
  credentials: true,
  allowedHeaders: ["Content-Type", "Authorization"],
};

// CORS middleware that allows credentials for the local micro-frontend origins.
export const corsMiddleware = cors(corsOptions);

// Strict limiter for login attempts; used only on /api/auth/login route.
export const loginRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  // Skip rate limiting in test mode so integration test suites with many login calls don't hit the ceiling.
  skip: () => isTest(),
  message: "Too many login attempts. Please try again in a minute.",
  standardHeaders: true,
  legacyHeaders: false,
});

// General API limiter for all other routes to prevent request flooding.
export const apiRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  skip: () => isTest(),
  standardHeaders: true,
  legacyHeaders: false,
});

// Dedicated rate limiter for the refresh endpoint — tighter than the general API limit.
// Refresh tokens carry session-level trust; 10 req/min is sufficient for legitimate rotation.
export const refreshRateLimit = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  skip: () => isTest(),
  message: "Too many refresh attempts. Please try again in a minute.",
  standardHeaders: true,
  legacyHeaders: false,
});

// Cookie parser middleware to read refresh token cookies and other cookie data.
export const cookieParserMiddleware: RequestHandler = cookieParser();
