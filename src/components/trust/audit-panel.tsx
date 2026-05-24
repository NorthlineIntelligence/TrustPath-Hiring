'use client'
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRecruiterDateTime } from "@/lib/format/datetime";
import {useAuditLogQuery} from "@/app/recruiter/audit/audit.query";

export function AuditPanel() {
  const {data, isLoading} = useAuditLogQuery();

    if (isLoading) {
        return <div>Loading...</div>;
    }
  return (
    <div className="space-y-4">
      {data?.items.map((entry) => (
        <Card key={entry.id}>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-500">{formatRecruiterDateTime(entry.createdAt)}</p>
              <h3 className="mt-2 text-xl font-bold text-slate-950">{entry.action}</h3>
              <p className="mt-2 text-sm text-slate-600">Actor: {entry.actor?.name}</p>
            </div>
            <div className="flex gap-2">
              <Badge tone={entry.isEdited ? "blue" : "slate"}>{entry.isEdited ? "Edited" : "Unedited"}</Badge>
              <Badge tone={entry.isSent ? "green" : "amber"}>{entry.isSent ? "Sent" : "Not sent"}</Badge>
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Data used</p>
              {/* TODO: fix this later*/}
              <p className="mt-2 text-sm text-slate-700">{Object.values(entry.dataUsed??[]).join(", ")}</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Score change</p>
              <p className="mt-2 text-sm text-slate-700">
                {/* TODO: fix this later*/}
                {Object.values(entry.scoreBefore)[0]} to {Object.values(entry.scoreAfter)[0]}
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
