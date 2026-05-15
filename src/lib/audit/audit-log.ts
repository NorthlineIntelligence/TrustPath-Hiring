import type { AuditLogEntry } from "@/types/domain";

export function createAuditEntry(input: Omit<AuditLogEntry, "id" | "timestamp">): AuditLogEntry {
  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...input
  };
}
