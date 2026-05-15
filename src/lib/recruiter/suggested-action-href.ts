import type { RecruiterAction, SuggestedAction } from "@/types/domain";

/** Workflow routes for compact triage actions (inbox badges). */
export function recruiterActionHref(action: RecruiterAction, candidateId: string): string {
  const id = encodeURIComponent(candidateId);
  switch (action) {
    case "outreach":
      return `/recruiter/outreach?candidate=${id}`;
    case "clarify":
      return `/recruiter/clarification?candidate=${id}`;
    case "review":
      return `/recruiter/candidates/${id}#trust-heading`;
    case "hold":
      return `/recruiter/candidates/${id}#human-heading`;
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

/**
 * Deep links for recruiter “suggested next step” — list and compare surfaces pass `candidateId`
 * so each action opens the right workflow (outreach composer, clarification queue, or profile section).
 */
export function suggestedActionHref(action: SuggestedAction, candidateId: string): string {
  const id = encodeURIComponent(candidateId);
  switch (action) {
    case "start_outreach":
      return `/recruiter/outreach?candidate=${id}`;
    case "request_clarification":
      return `/recruiter/clarification?candidate=${id}`;
    case "review_context":
      return `/recruiter/candidates/${id}#trust-heading`;
    case "review_now":
    case "keep_warm":
      return `/recruiter/candidates/${id}#human-heading`;
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
