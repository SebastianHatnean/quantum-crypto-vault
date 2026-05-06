import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { auditLog } from "../store/inMemory";

// Creates router used by the audit log feature in the vault application.
export const auditRouter = Router();

// Protects all audit endpoints with JWT authentication.
auditRouter.use(authenticate);

// GET / returns audit events sorted from newest to oldest.
auditRouter.get("/", (_req, res) => {
  // Creates a copy before sorting to avoid mutating in-memory source data.
  const sortedAuditLog = [...auditLog].sort((a, b) => {
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });

  return res.json(sortedAuditLog);
});

export default auditRouter;
