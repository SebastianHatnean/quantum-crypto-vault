export type AuditAction = 'KEY_GENERATED' | 'KEY_DELETED' | 'KEY_VIEWED';

export interface AuditRecord {
  id: string;
  action: AuditAction;
  keyId: string | null;
  timestamp: string;
  userId: string;
}
