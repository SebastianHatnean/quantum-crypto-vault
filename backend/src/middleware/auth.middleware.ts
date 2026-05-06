import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";
import type { JwtPayload } from "jsonwebtoken";
import { revokedAccessJtis } from "../store/inMemory";
import { getAccessSecret } from "../config/env";

interface AuthUser {
  id: string;
  email: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
) {
  const authorizationHeader = req.headers.authorization;
  const [scheme, token] = authorizationHeader?.split(" ") ?? [];

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, getAccessSecret()) as JwtPayload;
    const id = decoded.id;
    const email = decoded.email;

    if (typeof id !== "string" || typeof email !== "string") {
      return res.status(401).json({ error: "Invalid token" });
    }

    if (decoded.jti && revokedAccessJtis.has(decoded.jti)) {
      return res.status(401).json({ error: "Token revoked" });
    }

    req.user = { id, email };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
}