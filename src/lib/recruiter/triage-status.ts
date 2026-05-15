import type {
  FitStatus,
  RecruiterAction,
  RoleAlignment,
  SuggestedAction,
  TrustSignal,
  TrustStatus
} from "@/types/domain";

/** Inbox evidence-readiness band (internal key `TrustStatus`): materials coherence, not moral judgment. */
export function deriveTrustStatus(trustSignal: TrustSignal, roleAlignment: RoleAlignment): TrustStatus {
  if (trustSignal === "limited_context" && roleAlignment === "needs_more_context") {
    return "needs_context";
  }
  if (trustSignal === "verified_context" || trustSignal === "strong_evidence") {
    return "trusted";
  }
  return "clarify";
}

/** Capability / role-scope alignment band derived from structured role alignment (not employability). */
export function deriveFitStatus(roleAlignment: RoleAlignment): FitStatus {
  switch (roleAlignment) {
    case "strong_match":
      return "strong";
    case "relevant_match":
      return "relevant";
    case "adjacent_experience":
      return "adjacent";
    case "needs_more_context":
      return "clarify";
    case "potential_match":
      return "adjacent";
    default: {
      const _exhaustive: never = roleAlignment;
      return _exhaustive;
    }
  }
}

/** Compact recruiter move aligned to workflow routes. */
export function deriveRecruiterAction(suggestedAction: SuggestedAction): RecruiterAction {
  switch (suggestedAction) {
    case "review_now":
      return "review";
    case "start_outreach":
      return "outreach";
    case "request_clarification":
      return "clarify";
    case "review_context":
      return "clarify";
    case "keep_warm":
      return "hold";
    default: {
      const _exhaustive: never = suggestedAction;
      return _exhaustive;
    }
  }
}

export const TRUST_STATUS_LABEL: Record<TrustStatus, string> = {
  trusted: "High evidence confidence",
  clarify: "Clarification helpful",
  needs_context: "Limited signal confidence"
};

export const FIT_STATUS_LABEL: Record<FitStatus, string> = {
  strong: "Strong alignment",
  relevant: "Relevant alignment",
  adjacent: "Adjacent capability",
  clarify: "Scope needs context"
};

export const RECRUITER_ACTION_LABEL: Record<RecruiterAction, string> = {
  review: "Review",
  outreach: "Outreach",
  clarify: "Clarify",
  hold: "Hold"
};

export const TRUST_STATUS_TOOLTIP: Record<TrustStatus, string> = {
  trusted: "Materials show concrete operational detail—enough specificity for recruiter review without snap judgments.",
  clarify: "Clarification-first routing: lightweight context prompts can boost signal confidence.",
  needs_context: "Operational detail or packet specificity is sparse—confidence in interpretation stays limited."
};

export const FIT_STATUS_TOOLTIP: Record<FitStatus, string> = {
  strong: "Posted-scope relevance reads strong compared with stated experience—not a verdict on merit.",
  relevant: "Meaningful overlap with what this posting asks; still tune environment edges in conversation.",
  adjacent: "Transferable background—map ownership and operating scale deliberately.",
  clarify: "Scope alignment ambiguous until clearer role-specific operational context arrives."
};

export const RECRUITER_ACTION_TOOLTIP: Record<RecruiterAction, string> = {
  review: "Open profile + evidence—human-owned prioritization.",
  outreach: "Respectful recruiter outreach anchored to surfaced specifics.",
  clarify: "Templated clarification improves signal quality before sharper decisions.",
  hold: "Keep visible for timing—explicitly avoids automated disposition."
};

/** One-line glossary for evidence-confidence column (TPH drawer). */
export const TRUST_STATUS_DEFINITION_SHORT: Record<TrustStatus, string> = {
  trusted:
    "Evidence specificity supports confident recruiter review—not a judgment of character or authenticity.",
  clarify:
    "Clarification-first: quick prompts close contextual gaps rather than implying suppression.",
  needs_context:
    "Packet detail is insufficient for tight interpretation until more operational context arrives."
};

/** One-line glossary for capability-alignment column (TPH drawer). */
export const FIT_STATUS_DEFINITION_SHORT: Record<FitStatus, string> = {
  strong: "Posted-scope alignment reads strong—still human-owned downstream decisions.",
  relevant: "Meaningful operating overlap surfaced for recruiter confirmation.",
  adjacent: "Transferable capability—explicitly validate operating environment fit.",
  clarify: "Scope alignment remains unclear; gather role-specific operational evidence."
};

/** One-line glossary for Action column (TPH key / drawer). */
export const RECRUITER_ACTION_DEFINITION_SHORT: Record<RecruiterAction, string> = {
  review: "Go to profile and supporting evidence as your next step.",
  outreach: "Proceed with recruiter outreach when your process supports it.",
  clarify: "Send a brief clarification request before choosing next steps.",
  hold: "Keep in the queue for later review—not an automatic disposition."
};

/** Trusted lane: calm blue-green neutrals */
export function trustStatusToneClasses(status: TrustStatus): string {
  switch (status) {
    case "trusted":
      return "border-emerald-200/90 bg-emerald-50/90 text-emerald-950 ring-emerald-100";
    case "clarify":
      return "border-violet-200/90 bg-violet-50/90 text-violet-950 ring-violet-100";
    case "needs_context":
      return "border-slate-200 bg-slate-50 text-slate-800 ring-slate-100";
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function fitStatusToneClasses(status: FitStatus): string {
  switch (status) {
    case "strong":
      return "border-teal-200/90 bg-teal-50/90 text-teal-950 ring-teal-100";
    case "relevant":
      return "border-sky-200/90 bg-sky-50/90 text-sky-950 ring-sky-100";
    case "adjacent":
      return "border-indigo-200/80 bg-indigo-50/80 text-indigo-950 ring-indigo-100";
    case "clarify":
      return "border-amber-200/80 bg-amber-50/85 text-amber-950 ring-amber-100";
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export function recruiterActionToneClasses(action: RecruiterAction): string {
  switch (action) {
    case "review":
      return "border-emerald-200/90 bg-emerald-50/90 text-emerald-950 ring-emerald-100";
    case "outreach":
      return "border-teal-200/90 bg-teal-50/90 text-teal-950 ring-teal-100";
    case "clarify":
      return "border-amber-200/85 bg-amber-50/90 text-amber-950 ring-amber-100";
    case "hold":
      return "border-slate-200 bg-slate-50 text-slate-800 ring-slate-100";
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
