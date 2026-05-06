export interface ActivityPoint {
  date: string;
  count: number;
}

export interface StatsResponse {
  totalKeys: number;
  keysToday: number;
  activityLast7Days: ActivityPoint[];
}

export type AuditAction = "KEY_GENERATED" | "KEY_DELETED" | "KEY_VIEWED";

export interface AuditRecord {
  id: string;
  action: AuditAction;
  keyId: string | null; // null for KEY_VIEWED entries that cover all keys
  timestamp: string;
  userId: string;
}
