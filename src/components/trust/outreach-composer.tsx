"use client";

import { useMemo, useState } from "react";
import type { OutreachMessage } from "@/types/domain";
import { assertCandidateFacingMessageIsAllowed } from "@/lib/guardrails/ethical-ai";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function OutreachComposer({ message }: { message: OutreachMessage }) {
  const [body, setBody] = useState(message.editedBody || message.generatedBody);
  const review = useMemo(() => assertCandidateFacingMessageIsAllowed(body), [body]);

  return (
    <Card>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Editable outreach assistant</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">{message.subject}</h2>
        </div>
        <Badge tone={review.allowed ? "green" : "amber"}>
          {review.allowed ? "Guardrails passed" : "Needs language review"}
        </Badge>
      </div>
      <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm leading-6 text-blue-950">
        AI-assisted automation disclosure is required for candidate-facing automated messages and is included in this draft.
      </div>
      <label className="mt-6 block text-sm font-bold text-slate-900" htmlFor="outreach-body">
        Message body
      </label>
      <textarea
        id="outreach-body"
        value={body}
        onChange={(event) => setBody(event.target.value)}
        className="mt-3 min-h-[480px] w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-800 outline-none ring-blue-500 transition focus:ring-2"
      />
      {!review.allowed && (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Revise before sending. Flagged terms: {review.issues.join(", ")}.
        </div>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        <button className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">Save edited draft</button>
        <button className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700">
          Send after human review
        </button>
      </div>
    </Card>
  );
}
