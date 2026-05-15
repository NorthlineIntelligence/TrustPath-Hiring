import type { AuditLogEntry } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRecruiterDateTime } from "@/lib/format/datetime";

export function AuditPanel({ entries }: { entries: AuditLogEntry[] }) {
  return (
    <div className="space-y-4">
      {entries.map((entry) => (
        <Card key={entry.id}>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">{formatRecruiterDateTime(entry.timestamp)}</p>
              <h3 className="mt-2 text-xl font-bold text-slate-950">{entry.action}</h3>
              <p className="mt-2 text-sm text-slate-600">Actor: {entry.actor}</p>
            </div>
            <div className="flex gap-2">
              <Badge tone={entry.edited ? "blue" : "slate"}>{entry.edited ? "Edited" : "Unedited"}</Badge>
              <Badge tone={entry.sent ? "green" : "amber"}>{entry.sent ? "Sent" : "Not sent"}</Badge>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Data used</p>
              <p className="mt-2 text-sm text-slate-700">{entry.dataUsed.join(", ")}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Score change</p>
              <p className="mt-2 text-sm text-slate-700">
                {entry.scoreBefore} to {entry.scoreAfter}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Source system</p>
              <p className="mt-2 text-sm text-slate-700">{entry.sourceSystem}</p>
            </div>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600">{entry.explanation}</p>
        </Card>
      ))}
    </div>
  );
}
