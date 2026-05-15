import type { HumanReview, HumanReviewRecordedEvent, OverrideReason, RecruiterDecision } from "@/types/domain";
import {
  FIT_STATUS_LABEL,
  RECRUITER_ACTION_LABEL,
  TRUST_STATUS_LABEL
} from "@/lib/recruiter/triage-status";

export const RECRUITER_DECISION_OPTIONS: { decision: RecruiterDecision; label: string }[] = [
  { decision: "review", label: "Proceed with Review" },
  { decision: "outreach", label: "Start Outreach" },
  { decision: "clarify", label: "Request Clarification" },
  { decision: "hold", label: "Hold Candidate" },
  { decision: "override", label: "Override Recommendation" }
];

export const OVERRIDE_REASON_LABELS: Record<OverrideReason, string> = {
  candidate_stronger_than_surfaced: "Candidate appears stronger than surfaced",
  candidate_less_aligned_than_surfaced: "Candidate appears less aligned than surfaced",
  trust_concerns_resolved_manually: "Trust/context concerns resolved manually",
  need_hiring_manager_input: "Need more information from hiring manager",
  hiring_priorities_changed: "Hiring priorities changed",
  other: "Other"
};

export function recruiterReviewOutcomePill(humanReview: HumanReview | undefined): {
  pillText: string;
  tone: "pending" | "recorded" | "override";
} {
  if (!humanReview) {
    return { pillText: "Pending Review", tone: "pending" };
  }
  if (humanReview.recruiterDecision === "override") {
    return { pillText: "Reviewed + Override", tone: "override" };
  }
  const suffix =
    humanReview.recruiterDecision === "review"
      ? "Review"
      : humanReview.recruiterDecision === "outreach"
        ? "Outreach"
        : humanReview.recruiterDecision === "clarify"
          ? "Clarification"
          : "Hold";
  return { pillText: `Reviewed + ${suffix}`, tone: "recorded" };
}

export function buildHumanReviewRecord(input: {
  decision: RecruiterDecision;
  recruiterId: string;
  recruiterName: string;
  notes?: string;
  overrideReason?: OverrideReason;
  overrideReasonText?: string;
}): HumanReview {
  const reviewedAt = new Date().toISOString();
  const status = input.decision === "override" ? "reviewed_overridden" : "reviewed_actioned";
  return {
    status,
    recruiterId: input.recruiterId,
    recruiterName: input.recruiterName,
    reviewedAt,
    recruiterDecision: input.decision,
    recruiterNotes: input.notes?.trim() || undefined,
    overrideReason: input.decision === "override" ? input.overrideReason : undefined,
    overrideReasonText:
      input.decision === "override" && input.overrideReason === "other"
        ? input.overrideReasonText?.trim() || undefined
        : undefined
  };
}

export function buildHumanReviewAuditEvent(input: {
  candidateId: string;
  recruiterId: string;
  reviewedAt: string;
  trustStatusAtReview: HumanReviewRecordedEvent["trustStatusAtReview"];
  fitStatusAtReview: HumanReviewRecordedEvent["fitStatusAtReview"];
  suggestedActionAtReview: HumanReviewRecordedEvent["suggestedActionAtReview"];
  recruiterDecision: RecruiterDecision;
  overrideReason?: OverrideReason;
  overrideReasonText?: string;
  recruiterNotes?: string;
}): HumanReviewRecordedEvent {
  return {
    eventType: "human_review_recorded",
    candidateId: input.candidateId,
    recruiterId: input.recruiterId,
    reviewedAt: input.reviewedAt,
    trustStatusAtReview: input.trustStatusAtReview,
    fitStatusAtReview: input.fitStatusAtReview,
    suggestedActionAtReview: input.suggestedActionAtReview,
    recruiterDecision: input.recruiterDecision,
    overrideReason: input.overrideReason,
    overrideReasonText: input.overrideReasonText,
    recruiterNotes: input.recruiterNotes
  };
}

export function signalSummaryLines(input: {
  trustStatus: HumanReviewRecordedEvent["trustStatusAtReview"];
  fitStatus: HumanReviewRecordedEvent["fitStatusAtReview"];
  recruiterAction: HumanReviewRecordedEvent["suggestedActionAtReview"];
}): { trust: string; fit: string; action: string } {
  return {
    trust: TRUST_STATUS_LABEL[input.trustStatus],
    fit: FIT_STATUS_LABEL[input.fitStatus],
    action: RECRUITER_ACTION_LABEL[input.recruiterAction]
  };
}
