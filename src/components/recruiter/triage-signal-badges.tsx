"use client";

import { useId } from "react";
import Link from "next/link";
import type { FitStatus, RecruiterAction, TrustStatus } from "@/types/domain";
import { recruiterActionHref } from "@/lib/recruiter/suggested-action-href";
import {
  FIT_STATUS_LABEL,
  FIT_STATUS_TOOLTIP,
  RECRUITER_ACTION_LABEL,
  RECRUITER_ACTION_TOOLTIP,
  TRUST_STATUS_LABEL,
  TRUST_STATUS_TOOLTIP,
  fitStatusToneClasses,
  recruiterActionToneClasses,
  trustStatusToneClasses
} from "@/lib/recruiter/triage-status";

const badgeShell =
  "relative inline-flex max-w-full items-center justify-center rounded-md border px-2 py-0.5 text-xs font-semibold leading-none tracking-normal antialiased shadow-[0_1px_0_rgba(23,52,100,0.03)] outline-none ring-1 transition hover:brightness-[0.99] focus-visible:ring-2 focus-visible:ring-[#64748b] focus-visible:ring-offset-1";

/**
 * ATS inbox: allow 2-line wrapped labels with a shared min-height so Signal confidence, Capability,
 * Next step, and Profile pills visually align row-to-row.
 */
const tablePillMinHeight = "min-h-[3.125rem]";

const tableBadgeShell = `${tablePillMinHeight} w-full max-w-[8.25rem] shrink-0 whitespace-normal px-2 !py-2 text-center !leading-snug [text-wrap:balance]`;

const tableProfileShell = `${tablePillMinHeight} w-full max-w-[8.25rem] shrink-0 whitespace-normal px-2 !py-2 text-center !leading-snug [text-wrap:balance]`;

/** Neutral outline pill for “Open” — same text metrics as signal badges */
const profileOpenToneClasses =
  "border-slate-200 bg-white text-slate-800 ring-slate-100 hover:border-[#c7d2fe]";

const tooltipShell =
  "pointer-events-none invisible absolute bottom-[calc(100%+6px)] left-1/2 z-20 w-max max-w-[min(260px,calc(100vw-2rem))] -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-left text-xs font-normal leading-snug tracking-normal antialiased text-slate-700 opacity-0 shadow-lg ring-1 ring-slate-100 transition duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100";

/** Evidence-readiness inbox band (distinct from moral “trustworthiness”). Kept typed as TrustStatus internally. */
export function TrustStatusBadge({
  status,
  layout = "default"
}: {
  status: TrustStatus;
  /** `table`: fixed size, centered in grid column (recruiter inbox). */
  layout?: "default" | "table";
}) {
  const uid = useId();
  const tipId = `triage-evidence-${uid}`;
  const wrap = layout === "table" ? "group relative flex w-full justify-center" : "group relative inline-flex max-w-full justify-center";
  const face = `${badgeShell} cursor-default ${trustStatusToneClasses(status)}${layout === "table" ? ` ${tableBadgeShell}` : ""}`;

  return (
    <span className={wrap}>
      <button type="button" className={face} aria-describedby={tipId}>
        {TRUST_STATUS_LABEL[status]}
      </button>
      <span id={tipId} role="tooltip" className={tooltipShell}>
        {TRUST_STATUS_TOOLTIP[status]}
      </span>
    </span>
  );
}

export const EvidenceReadinessBadge = TrustStatusBadge;

export function FitStatusBadge({
  status,
  layout = "default"
}: {
  status: FitStatus;
  layout?: "default" | "table";
}) {
  const uid = useId();
  const tipId = `triage-fit-${uid}`;
  const wrap = layout === "table" ? "group relative flex w-full justify-center" : "group relative inline-flex max-w-full justify-center";
  const face = `${badgeShell} cursor-default ${fitStatusToneClasses(status)}${layout === "table" ? ` ${tableBadgeShell}` : ""}`;

  return (
    <span className={wrap}>
      <button type="button" className={face} aria-describedby={tipId}>
        {FIT_STATUS_LABEL[status]}
      </button>
      <span id={tipId} role="tooltip" className={tooltipShell}>
        {FIT_STATUS_TOOLTIP[status]}
      </span>
    </span>
  );
}

export function RecruiterActionBadge({
  action,
  candidateId,
  layout = "default"
}: {
  action: RecruiterAction;
  candidateId: string;
  layout?: "default" | "table";
}) {
  const uid = useId();
  const tipId = `triage-action-${uid}`;
  const href = recruiterActionHref(action, candidateId);
  const wrap = layout === "table" ? "group relative flex w-full justify-center" : "group relative inline-flex max-w-full justify-center";
  const face = `${badgeShell} cursor-pointer ${recruiterActionToneClasses(action)}${layout === "table" ? ` ${tableBadgeShell}` : ""}`;
  const label = RECRUITER_ACTION_LABEL[action];
  const tip = RECRUITER_ACTION_TOOLTIP[action];

  return (
    <span className={wrap}>
      <Link
        href={href}
        className={`${face} no-underline`}
        aria-describedby={tipId}
        aria-label={`${label}: ${tip}`}
      >
        {label}
      </Link>
      <span id={tipId} role="tooltip" className={tooltipShell}>
        {tip}
      </span>
    </span>
  );
}

/** Same typography shell as evidence / capability / action — Profile column narrower */
export function ProfileOpenBadge({
  candidateId,
  layout = "default"
}: {
  candidateId: string;
  layout?: "default" | "table";
}) {
  const wrap =
    layout === "table" ? "relative flex w-full justify-center" : "relative inline-flex max-w-full justify-center";
  const face = `${badgeShell} cursor-pointer ${profileOpenToneClasses} no-underline${layout === "table" ? ` ${tableProfileShell}` : ""}`;

  return (
    <span className={wrap}>
      <Link href={`/recruiter/candidates/${candidateId}`} className={face}>
        Open
      </Link>
    </span>
  );
}
