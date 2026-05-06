import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { keys, auditLog } from "../store/inMemory";

export interface StatsResponse {
  totalKeys: number;
  keysToday: number;
  activityLast7Days: { date: string; count: number }[];
}

// Creates router used by the admin dashboard stats endpoint.
export const statsRouter = Router();

// Protects all stats endpoints with JWT authentication.
statsRouter.use(authenticate);

// GET / returns key totals and 7-day activity histogram.
statsRouter.get("/", (_req, res) => {
  const now = new Date();

  // Counts total keys currently stored in memory.
  const totalKeys = keys.length;

  // Counts keys created on the current calendar day (UTC, consistent with activityLast7Days).
  const todayKey = now.toISOString().split("T")[0];
  const keysToday = keys.filter(
    (key) => key.createdAt.split("T")[0] === todayKey,
  ).length;

  // Builds a date-indexed map for the last 7 days, including today.
  const activityByDate = new Map<string, number>();
  for (let index = 6; index >= 0; index -= 1) {
    const date = new Date(now);
    date.setHours(0, 0, 0, 0);
    date.setDate(now.getDate() - index);
    const dateKey = date.toISOString().split("T")[0];
    activityByDate.set(dateKey, 0);
  }

  // Aggregates audit events that belong to the tracked 7-day window.
  for (const entry of auditLog) {
    const dateKey = new Date(entry.timestamp).toISOString().split("T")[0];
    if (activityByDate.has(dateKey)) {
      activityByDate.set(dateKey, (activityByDate.get(dateKey) ?? 0) + 1);
    }
  }

  // Converts map into dashboard-friendly array format.
  const activityLast7Days = Array.from(activityByDate.entries()).map(
    ([date, count]) => ({
      date,
      count,
    }),
  );

  const body: StatsResponse = { totalKeys, keysToday, activityLast7Days };
  return res.json(body);
});

export default statsRouter;
