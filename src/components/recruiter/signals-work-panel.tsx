"use client";

import { useEffect, useId, type SVGProps } from "react";
import type { FitStatus, RecruiterAction, TrustStatus } from "@/types/domain";
import {
  FIT_STATUS_DEFINITION_SHORT,
  FIT_STATUS_LABEL,
  RECRUITER_ACTION_DEFINITION_SHORT,
  RECRUITER_ACTION_LABEL,
  TRUST_STATUS_DEFINITION_SHORT,
  TRUST_STATUS_LABEL
} from "@/lib/recruiter/triage-status";

function InfoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden {...props}>
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.25" />
      <path stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" d="M10 9.25V14M10 6.75h.01" />
    </svg>
  );
}

const TRUST_ORDER: TrustStatus[] = ["trusted", "clarify", "needs_context"];
const FIT_ORDER: FitStatus[] = ["strong", "relevant", "adjacent", "clarify"];
const ACTION_ORDER: RecruiterAction[] = ["review", "outreach", "clarify", "hold"];

function SignalMatrixColumn({
  columnTitle,
  rows
}: {
  columnTitle: string;
  rows: readonly { label: string; definition: string }[];
}) {
  const headingId = useId();

  return (
    <section
      className="flex min-h-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_0_rgba(23,52,100,0.04)]"
      aria-labelledby={headingId}
    >
      <p
        id={headingId}
        className="border-b border-slate-200 bg-[#fafcff] px-3 py-2.5 text-center text-xs font-bold uppercase tracking-[0.07em] text-slate-700"
      >
        {columnTitle}
      </p>
      <div className="max-h-[min(52vh,28rem)] overflow-y-auto">
        <table className="w-full border-collapse text-left text-[13px] leading-snug">
          <thead className="sr-only">
            <tr>
              <th scope="col">Label</th>
              <th scope="col">Definition</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="w-[36%] align-top px-3 py-2.5 font-semibold text-slate-900 lg:w-[34%]"
                >
                  {row.label}
                </th>
                <td className="align-top px-3 py-2.5 text-slate-600">{row.definition}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function HowSignalsWorkButton({ onClick, expanded }: { onClick: () => void; expanded: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      aria-expanded={expanded}
      className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-[#173464] shadow-sm outline-none ring-[#34b0b4] transition hover:border-[#c7d2fe] hover:bg-[#fafcff] focus-visible:ring-2"
    >
      <span className="text-left leading-tight">How prioritization bands work</span>
      <InfoIcon className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-[#2557a7]" />
    </button>
  );
}

export function SignalsWorkPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  const trustRows = TRUST_ORDER.map((key) => ({
    label: TRUST_STATUS_LABEL[key],
    definition: TRUST_STATUS_DEFINITION_SHORT[key]
  }));

  const fitRows = FIT_ORDER.map((key) => ({
    label: FIT_STATUS_LABEL[key],
    definition: FIT_STATUS_DEFINITION_SHORT[key]
  }));

  const actionRows = ACTION_ORDER.map((key) => ({
    label: RECRUITER_ACTION_LABEL[key],
    definition: RECRUITER_ACTION_DEFINITION_SHORT[key]
  }));

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/30"
        aria-label="Close prioritization bands explainer"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative flex h-full w-full max-w-4xl flex-col border-l border-slate-200 bg-white shadow-[0_0_48px_rgba(23,52,100,0.12)]"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <p id={titleId} className="text-base font-bold text-slate-950">
            How prioritization bands work
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Close
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          <p className="text-sm leading-6 text-slate-700">
            Each inbox band compresses recruiter workload:{" "}
            <span className="font-semibold text-slate-900">evidence specificity</span>,{" "}
            <span className="font-semibold text-slate-900">capability alignment</span>
            relative to this posting, and a suggested{" "}
            <span className="font-semibold text-slate-900">next operational move</span>. Signals support prioritization and
            clarification—they never auto-advance hiring outcomes.
          </p>

          <div className="grid gap-4 lg:grid-cols-3">
            <SignalMatrixColumn columnTitle="Evidence readiness" rows={trustRows} />
            <SignalMatrixColumn columnTitle="Capability alignment" rows={fitRows} />
            <SignalMatrixColumn columnTitle="Suggested next step" rows={actionRows} />
          </div>

          <p className="rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-3 text-xs leading-5 text-slate-600">
            Evidence readiness covers packet specificity—not interpersonal judgment. Capability alignment summarizes posted-scope overlap,
            not employability. Actions route recruiter workflows; you retain override authority and accountability on every candidate.
          </p>
        </div>
      </div>
    </div>
  );
}
