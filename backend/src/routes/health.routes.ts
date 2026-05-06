import { Router } from "express";

// Creates router used for liveness/health checks.
export const healthRouter = Router();

// Public endpoint used by Docker and CI to verify server availability.
healthRouter.get("/", (_req, res) => {
  return res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

export default healthRouter;
