import { Router } from "express";
import { v4 as uuid } from "uuid";
import { authenticate } from "../middleware/auth.middleware";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";
import { keys, auditLog } from "../store/inMemory";
import type { KeyRecord } from "../store/inMemory";
import { ALLOWED_ALGORITHMS } from "../config/algorithms";

export const keysRouter = Router();

keysRouter.use(authenticate);

// KeyResponse omits publicKey — the JWK is stored server-side but never sent back
// to the client after the initial POST (it's already in the browser that generated it).
type KeyResponse = Omit<KeyRecord, "publicKey">;

function toKeyResponse(key: KeyRecord): KeyResponse {
  const { publicKey: _omitted, ...rest } = key;
  return rest;
}

keysRouter.get("/", (req: AuthenticatedRequest, res) => {
  auditLog.push({
    id: uuid(),
    action: "KEY_VIEWED",
    // null signals "all keys viewed" — no single key targeted (API-2)
    keyId: null,
    timestamp: new Date().toISOString(),
    userId: req.user?.id ?? "unknown",
  });
  return res.json(keys.map(toKeyResponse));
});

keysRouter.post("/", (req: AuthenticatedRequest, res) => {
  const { name, algorithm, publicKey, fingerprint } = req.body as {
    name?: string;
    algorithm?: string;
    publicKey?: string;
    fingerprint?: string;
  };

  if (!name || !algorithm || !publicKey || !fingerprint) {
    return res.status(400).json({ error: "Missing required key fields" });
  }

  if (!ALLOWED_ALGORITHMS.includes(algorithm as (typeof ALLOWED_ALGORITHMS)[number])) {
    return res.status(400).json({ error: "Unsupported algorithm" });
  }

  if (name.length > 100 || fingerprint.length > 100 || publicKey.length > 8000) {
    return res.status(400).json({ error: "Field exceeds maximum length" });
  }

  if (/[<>"'`\\]/.test(name)) {
    return res.status(400).json({ error: "Invalid characters in key name" });
  }

  try {
    const parsed = JSON.parse(publicKey) as Record<string, unknown>;
    if (typeof parsed.kty !== "string") throw new Error();
  } catch {
    return res.status(400).json({ error: "publicKey must be a valid JWK JSON string" });
  }

  const createdKey: KeyRecord = {
    id: uuid(),
    name,
    algorithm,
    publicKey,
    fingerprint,
    createdAt: new Date().toISOString(),
  };

  keys.push(createdKey);

  auditLog.push({
    id: uuid(),
    action: "KEY_GENERATED",
    keyId: createdKey.id,
    timestamp: new Date().toISOString(),
    userId: req.user?.id ?? "unknown",
  });

  return res.status(201).json(toKeyResponse(createdKey));
});

keysRouter.delete("/:id", (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const keyIndex = keys.findIndex((key) => key.id === id);

  if (keyIndex === -1) {
    return res.status(404).json({ error: "Key not found" });
  }

  keys.splice(keyIndex, 1);

  auditLog.push({
    id: uuid(),
    action: "KEY_DELETED",
    keyId: id,
    timestamp: new Date().toISOString(),
    userId: req.user?.id ?? "unknown",
  });

  return res.sendStatus(204);
});

export default keysRouter;
