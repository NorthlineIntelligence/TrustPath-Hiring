import Link from "next/link";
import type { EvidenceDepth, RoleAlignment, SuggestedAction, TrustSignal } from "@/types/domain";
import { EvidenceDepthHint } from "@/components/recruiter/evidence-depth-hint";
import { EVIDENCE_DEPTH_LABEL } from "@/lib/recruiter/evidence-depth";

export const TRUST_SIGNAL_LABEL: Record<TrustSignal, string> = {
  verified_context: "Coherent Packet",
  strong_evidence: "Strong Operational Detail",
  emerging_evidence: "Evidence Emerging",
  limited_context: "Sparse Operational Detail",
  clarification_helpful: "Clarification Recommended"
};

export const ROLE_ALIGNMENT_LABEL: Record<RoleAlignment, string> = {
  strong_match: "Strong Scope Fit",
  relevant_match: "Relevant Scope Fit",
  potential_match: "Developing Scope Fit",
  adjacent_experience: "Adjacent Capability",
  needs_more_context: "Scope Evidence Needed"
};

export const SUGGESTED_ACTION_LABEL: Record<SuggestedAction, string> = {
  review_now: "Review Now",
  start_outreach: "Start Outreach",
  request_clarification: "Request Clarification",
  review_context: "Review Context",
  keep_warm: "Keep Warm"
};

/** Trust lane: soft blue / purple neutrals → evidence readiness & packet specificity */
const triageTrustSurfaces: Record<TrustSignal, string> = {
  verified_context: "border-[#aec0f5] bg-[#eef2ff]",
  strong_evidence: "border-[#c2caf5] bg-[#f2f4ff]",
  emerging_evidence: "border-[#cdc0f5] bg-[#f7f5ff]",
  limited_context: "border-[#d5d3e6] bg-[#f7f7fc]",
  clarification_helpful: "border-[#c4b8e0] bg-[#f3f1f9]"
};

/** Role lane: teal / indigo → relevance to the role */
const triageRoleSurfaces: Record<RoleAlignment, string> = {
  strong_match: "border-[#5eead4] bg-[#ecfdf8]",
  relevant_match: "border-[#818cf8] bg-[#eef2ff]",
  potential_match: "border-[#7dd3fc] bg-[#f0f9ff]",
  adjacent_experience: "border-[#a5b4fc] bg-[#f5f3ff]",
  needs_more_context: "border-[#94a3b8] bg-[#f1f5f9]"
};

/** Action lane: greens = move now / outreach, amber = clarify, neutrals = defer / context */
const triageActionSurfaces: Record<SuggestedAction, string> = {
  review_now: "border-[#34d399] bg-[#ecfdf5]",
  start_outreach: "border-[#4ade80] bg-[#f0fdf4]",
  request_clarification: "border-[#fbbf24] bg-[#fffbeb]",
  review_context: "border-[#cbd5e1] bg-[#f8fafc]",
  keep_warm: "border-[#d1d5db] bg-[#f9fafb]"
};

const triageActionText: Record<SuggestedAction, string> = {
  review_now: "text-[#065f46]",
  start_outreach: "text-[#14532d]",
  request_clarification: "text-[#92400e]",
  review_context: "text-[#334155]",
  keep_warm: "text-[#475569]"
};

export type SignalBadgePresentation = "pill" | "triage";

const tableUniformPill =
  "inline-flex max-w-none flex-col items-center justify-center gap-0.5 text-center h-[3rem] min-h-[3rem] w-[11.75rem] min-w-[11.75rem] max-w-[11.75rem] shrink-0 whitespace-normal px-3 py-1.5";

/** Taller trust pill when evidence depth line is shown */
const tableTrustPillWithEvidence =
  "inline-flex max-w-none flex-col items-center justify-center gap-0 text-center min-h-[4.375rem] h-auto w-[11.75rem] min-w-[11.75rem] max-w-[11.75rem] shrink-0 whitespace-normal px-3 py-2";

export function TrustSignalBadge({
  signal,
  presentation = "pill",
  uniformWidth = false,
  evidenceDepth,
  evidenceDepthExplanation
}: {
  signal: TrustSignal;
  presentation?: SignalBadgePresentation;
  /** Fixed-width pills for aligned recruiter tables */
  uniformWidth?: boolean;
  evidenceDepth?: EvidenceDepth;
  evidenceDepthExplanation?: string | null;
}) {
  const label = TRUST_SIGNAL_LABEL[signal];
  const tones: Record<TrustSignal, string> = {
    verified_context:
      "border-[#9fb4f3] bg-[#eef2ff] text-[#1e3360] ring-1 ring-[#c7d2fe]/90",
    strong_evidence:
      "border-[#b9c6f5] bg-[#f4f6ff] text-[#283a66] ring-1 ring-[#c7d2fe]/65",
    emerging_evidence:
      "border-[#c9bdfa] bg-[#f8f6ff] text-[#452c73] ring-1 ring-[#ddd6fe]/85",
    limited_context:
      "border-[#d6d5e8] bg-[#f8f8fd] text-[#3f3f55] ring-1 ring-[#e0e7ff]/75",
    clarification_helpful:
      "border-[#bdb3db] bg-[#f5f4fa] text-[#3d3558] ring-1 ring-[#e9d5ff]/60"
  };

  const trustFrame = uniformWidth
    ? evidenceDepth
      ? `${tableTrustPillWithEvidence} rounded-full border leading-tight`
      : `${tableUniformPill} rounded-full border leading-tight`
    : evidenceDepth
      ? "inline-flex max-w-full flex-col items-stretch gap-1 rounded-full border px-3 py-1.5 text-xs font-bold leading-snug "
      : "inline-flex max-w-full flex-wrap items-center gap-x-1 rounded-full border px-3 py-1 text-xs font-bold leading-snug ";

  const announce =
    evidenceDepth != null
      ? `Evidence readiness: ${label}. Specificity tier: ${EVIDENCE_DEPTH_LABEL[evidenceDepth]}.`
      : `Evidence readiness: ${label}`;

  if (presentation === "triage") {
    return (
      <div
        role="group"
        aria-label={`Evidence readiness: ${label}`}
        className={`flex min-h-[52px] flex-col justify-center rounded-md border px-3 py-2 shadow-sm ${triageTrustSurfaces[signal]}`}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5666a3]">
          Evidence readiness
        </p>
        <p className="mt-0.5 text-sm font-semibold leading-snug tracking-tight text-slate-900">{label}</p>
        {evidenceDepth ? (
          <EvidenceDepthHint
            captionAlign="start"
            depth={evidenceDepth}
            explanation={evidenceDepthExplanation}
            mutedCaptionClass="text-[#5666a3]"
          />
        ) : null}
      </div>
    );
  }

  return (
    <span
      role="status"
      aria-label={announce}
      title={label}
      className={`${trustFrame}${tones[signal]}`}
    >
      {uniformWidth ? (
        <>
          <span className="w-full text-center text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5666a3]">
            Evidence readiness
          </span>
          <span className="line-clamp-2 w-full text-center text-sm font-bold leading-snug">{label}</span>
          {evidenceDepth ? (
            <EvidenceDepthHint
              depth={evidenceDepth}
              explanation={evidenceDepthExplanation}
              mutedCaptionClass="text-[#5666a3]"
            />
          ) : null}
        </>
      ) : (
        <>
          <span className="inline-flex flex-wrap items-center gap-x-1">
            <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#5666a3]">
              Evidence:
            </span>
            <span className="min-w-0 whitespace-normal">{label}</span>
          </span>
          {evidenceDepth ? (
            <EvidenceDepthHint
              captionAlign="start"
              depth={evidenceDepth}
              explanation={evidenceDepthExplanation}
              mutedCaptionClass="text-[#5666a3]"
            />
          ) : null}
        </>
      )}
    </span>
  );
}

export function RoleAlignmentBadge({
  alignment,
  presentation = "pill",
  uniformWidth = false
}: {
  alignment: RoleAlignment;
  presentation?: SignalBadgePresentation;
  uniformWidth?: boolean;
}) {
  const label = ROLE_ALIGNMENT_LABEL[alignment];

  const tones: Record<RoleAlignment, string> = {
    strong_match:
      "border-[#2dd4bf] bg-[#f0fdfa] text-[#134e48] ring-1 ring-[#99f6e4]/90",
    relevant_match:
      "border-[#6366f1] bg-[#eef2ff] text-[#312c85] ring-1 ring-[#a5b4fc]/85",
    potential_match:
      "border-[#38bdf8] bg-[#f0f9ff] text-[#0c4a6e] ring-1 ring-[#7dd3fc]/80",
    adjacent_experience:
      "border-[#818cf8] bg-[#f5f3ff] text-[#3730a3] ring-1 ring-[#c7d2fe]/70",
    needs_more_context:
      "border-[#94a3b8] bg-[#f8fafc] text-[#334155] ring-1 ring-[#cbd5e1]/90"
  };

  if (presentation === "triage") {
    return (
      <div
        role="group"
        aria-label={`Role alignment: ${label}`}
        className={`flex min-h-[52px] flex-col justify-center rounded-md border px-3 py-2 shadow-sm ${triageRoleSurfaces[alignment]}`}
      >
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0f766e]">Role alignment</p>
        <p className="mt-0.5 text-sm font-semibold leading-snug tracking-tight text-slate-900">{label}</p>
      </div>
    );
  }

  return (
    <span
      role="status"
      aria-label={`Role alignment: ${label}`}
      title={label}
      className={`${uniformWidth ? `${tableUniformPill} rounded-full border leading-tight ` : `inline-flex max-w-full flex-wrap items-center gap-x-1 rounded-full border px-3 py-1 text-xs font-bold leading-snug `} ${tones[alignment]}`}
    >
      {uniformWidth ? (
        <>
          <span className="w-full text-center text-[11px] font-semibold uppercase tracking-[0.1em] text-[#0f766e]">
            Role fit
          </span>
          <span className="line-clamp-2 w-full text-center text-sm font-bold leading-snug">{label}</span>
        </>
      ) : (
        <>
          <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0f766e]">
            Role:
          </span>
          <span className="min-w-0 whitespace-normal">{label}</span>
        </>
      )}
    </span>
  );
}

export function SuggestedActionBadge({
  action,
  presentation = "pill",
  uniformWidth = false,
  href,
  ariaLabel
}: {
  action: SuggestedAction;
  presentation?: SignalBadgePresentation;
  uniformWidth?: boolean;
  /** When set, the pill is a navigational control (e.g. ATS row → outreach / clarification / profile). */
  href?: string;
  /** Overrides default “Go to workflow” description for assistive tech. */
  ariaLabel?: string;
}) {
  const label = SUGGESTED_ACTION_LABEL[action];
  /** Actions: urgency / outreach (green), clarify (amber), defer or read (neutral slate). */
  const tones: Record<SuggestedAction, string> = {
    review_now:
      "border-[#34d399] bg-[#ecfdf5] text-[#065f46] ring-1 ring-[#a7f3d0]",
    start_outreach:
      "border-[#4ade80] bg-[#f0fdf4] text-[#14532d] ring-1 ring-[#86efac]",
    request_clarification:
      "border-[#f59e0b] bg-[#fffbeb] text-[#92400e] ring-1 ring-[#fde68a]",
    review_context:
      "border-[#94a3b8] bg-[#f8fafc] text-[#334155] ring-1 ring-[#e2e8f0]",
    keep_warm:
      "border-[#a1abb8] bg-[#fafafa] text-[#475569] ring-1 ring-[#e5e7eb]"
  };

  const captionClass: Record<SuggestedAction, string> = {
    review_now: "text-[#047857]",
    start_outreach: "text-[#15803d]",
    request_clarification: "text-[#92400e]",
    review_context: "text-slate-600",
    keep_warm: "text-slate-600"
  };

  const focusRingClass: Record<SuggestedAction, string> = {
    review_now: "focus-visible:ring-emerald-600",
    start_outreach: "focus-visible:ring-emerald-600",
    request_clarification: "focus-visible:ring-amber-600",
    review_context: "focus-visible:ring-slate-500",
    keep_warm: "focus-visible:ring-slate-400"
  };

  if (presentation === "triage") {
    return (
      <div
        role="group"
        aria-label={`Suggested recruiter action: ${label}`}
        className={`flex min-h-[52px] flex-col justify-center rounded-md border px-3 py-2 shadow-sm ${triageActionSurfaces[action]}`}
      >
        <p className={`text-[10px] font-semibold uppercase tracking-[0.12em] ${captionClass[action]}`}>Suggested action</p>
        <p className={`mt-0.5 text-sm font-semibold leading-snug tracking-tight ${triageActionText[action]}`}>{label}</p>
      </div>
    );
  }

  const baseClass = `${uniformWidth ? `${tableUniformPill} rounded-full border font-bold leading-snug ` : `inline-flex max-w-full items-center rounded-full border px-3 py-1 text-xs font-bold leading-snug `} ${tones[action]}`;
  const interactiveClass = href
    ? ` cursor-pointer outline-none transition hover:brightness-[0.992] focus-visible:ring-2 focus-visible:ring-offset-2 ${focusRingClass[action]}`
    : "";

  const body = uniformWidth ? (
    <>
      <span
        className={`w-full text-center text-[11px] font-semibold uppercase tracking-[0.1em] ${captionClass[action]}`}
      >
        Suggested action
      </span>
      <span className="line-clamp-2 w-full px-0.5 text-center text-sm font-bold leading-snug">{label}</span>
    </>
  ) : (
    label
  );

  if (href) {
    return (
      <Link
        href={href}
        title={label}
        aria-label={ariaLabel ?? `Open workflow for suggested action: ${label}`}
        className={`${baseClass}${interactiveClass}`}
      >
        {body}
      </Link>
    );
  }

  return (
    <span
      role="status"
      aria-label={`Suggested recruiter action: ${label}`}
      title={label}
      className={baseClass}
    >
      {body}
    </span>
  );
}
