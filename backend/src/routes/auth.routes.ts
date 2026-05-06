import { Router } from "express";
import jwt from "jsonwebtoken";
import type { JwtPayload } from "jsonwebtoken";
import { v4 as uuid } from "uuid";
import { revokedRefreshJtis, revokedAccessJtis } from "../store/inMemory";
import { getAccessSecret, getRefreshSecret, isProduction } from "../config/env";

export const authRouter = Router();

// Hardcoded demo credentials for the portfolio project.
const ADMIN_EMAIL = "admin@quantumcryptovault.com";
const ADMIN_PASSWORD = "password123";

// Named constants keep JWT expiry and cookie maxAge in sync.
// Change one and you must change both — they represent the same semantic duration.
const ACCESS_TOKEN_EXPIRY = "15m";
const REFRESH_TOKEN_EXPIRY = "7d";
const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
// Absolute session ceiling — no matter how many rotations happen, the session
// expires 7 days after the original login (S-4 fix: prevents infinite sliding window).
const SESSION_MAX_SECONDS = 7 * 24 * 60 * 60;

const refreshCookieOptions = {
  httpOnly: true,
  secure: isProduction(),
  sameSite: "strict" as const,
  maxAge: REFRESH_COOKIE_MAX_AGE_MS,
};

// POST /login validates credentials and issues access + refresh tokens.
authRouter.post("/login", (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (email !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const accessToken = jwt.sign(
    { id: "1", email, jti: uuid() },
    getAccessSecret(),
    { expiresIn: ACCESS_TOKEN_EXPIRY },
  );

  // sessionIat is the epoch-second of original login — carried in every rotated
  // refresh token so /refresh can enforce an absolute session ceiling (S-4).
  const sessionIat = Math.floor(Date.now() / 1000);

  const refreshToken = jwt.sign(
    { id: "1", jti: uuid(), sessionIat },
    getRefreshSecret(),
    { expiresIn: REFRESH_TOKEN_EXPIRY },
  );

  res.cookie("refreshToken", refreshToken, refreshCookieOptions);

  // id matches the userId embedded in the JWT so the frontend User type is satisfied.
  return res.json({
    accessToken,
    user: { id: "1", email },
  });
});

// POST /refresh rotates refresh token and issues a new access token.
authRouter.post("/refresh", (req, res) => {
  const refreshToken = req.cookies?.refreshToken as string | undefined;

  if (!refreshToken) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(
      refreshToken,
      getRefreshSecret(),
    ) as JwtPayload;

    if (
      typeof decoded.id !== "string" ||
      typeof decoded.jti !== "string" ||
      typeof decoded.sessionIat !== "number"
    ) {
      return res.status(401).json({ error: "Invalid token" });
    }

    // Absolute session ceiling — a session can never exceed SESSION_MAX_SECONDS
    // regardless of how many rotations have occurred (S-4 fix).
    if (Math.floor(Date.now() / 1000) - decoded.sessionIat > SESSION_MAX_SECONDS) {
      return res.status(401).json({ error: "Session expired" });
    }

    // Rejects refresh tokens that have already been used (true rotation enforcement).
    if (revokedRefreshJtis.has(decoded.jti)) {
      return res.status(401).json({ error: "Token already used" });
    }

    revokedRefreshJtis.add(decoded.jti);

    const accessToken = jwt.sign(
      { id: decoded.id, email: ADMIN_EMAIL, jti: uuid() },
      getAccessSecret(),
      { expiresIn: ACCESS_TOKEN_EXPIRY },
    );

    // Carry sessionIat forward so the absolute window is preserved across rotations.
    const rotatedRefreshToken = jwt.sign(
      { id: decoded.id, jti: uuid(), sessionIat: decoded.sessionIat },
      getRefreshSecret(),
      { expiresIn: REFRESH_TOKEN_EXPIRY },
    );

    res.cookie("refreshToken", rotatedRefreshToken, refreshCookieOptions);

    return res.json({ accessToken });
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
});

// POST /logout clears refresh token cookie and ends server-side session continuity.
authRouter.post("/logout", (req, res) => {
  // S-1 fix: use jwt.verify (not jwt.decode) so only properly signed tokens can
  // contribute a jti to the revocation set — prevents jti poisoning via crafted tokens.
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const decoded = jwt.verify(token, getAccessSecret()) as JwtPayload;
      if (decoded.jti) {
        revokedAccessJtis.add(decoded.jti);
      }
    } catch {
      // Invalid/expired token — ignore, still proceed with logout
    }
  }

  const refreshToken = req.cookies?.refreshToken as string | undefined;
  if (refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, getRefreshSecret()) as JwtPayload;
      if (decoded.jti) {
        revokedRefreshJtis.add(decoded.jti);
      }
    } catch {
      // Invalid refresh token — ignore, still proceed with logout
    }
  }

  // S-2 fix: pass matching cookie options so browsers following RFC 6265bis
  // (Secure cookies can only be overwritten by Secure responses) correctly clear it.
  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: isProduction(),
    sameSite: "strict",
  });

  return res.sendStatus(204);
});

export default authRouter;
