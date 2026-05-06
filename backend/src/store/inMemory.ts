export interface KeyRecord {
  id: string;
  name: string;
  algorithm: string;
  createdAt: string;
  fingerprint: string;
  publicKey: string;
}

export interface AuditRecord {
  id: string;
  action: "KEY_GENERATED" | "KEY_DELETED" | "KEY_VIEWED";
  // null for KEY_VIEWED entries that cover all keys (no specific key targeted)
  keyId: string | null;
  timestamp: string;
  userId: string;
}

export const keys: KeyRecord[] = [];
export const auditLog: AuditRecord[] = [];

// Consumed refresh token jtis — checked on every /refresh call to enforce true rotation.
export const revokedRefreshJtis = new Set<string>();

// Revoked access token jtis — checked in authenticate middleware to honour logout immediately.
export const revokedAccessJtis = new Set<string>();
