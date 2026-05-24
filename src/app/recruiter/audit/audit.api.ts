import {AuditLogEntry, PaginatedResponse} from "@/types/domain";

export async function getAuditLogItems() {

  const res = await fetch('http://localhost:8000/organizations/org_northstar/audit-logs?limit=50&offset=0');

  if (!res.ok) {
    throw new Error('Failed');
  }
  const data:PaginatedResponse<AuditLogEntry> = await res.json();


  return data;
}