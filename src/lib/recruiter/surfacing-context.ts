import type { FitStatus, RecruiterAction, TrustStatus } from "@/types/domain";
import { formatRecruiterDateTime } from "@/lib/format/datetime";

/**
 * Lightweight “why surfaced now” bullets + ATS freshness —
 * recruiter-facing prioritization narration, not predictions.
 */
export function deriveRecruiterSurfacing(input: {
  trustStatus: TrustStatus;
  fitStatus: FitStatus;
  recruiterAction: RecruiterAction;
  lastActivityAt: string;
}): {
  surfacingBullets: string[];
  signalFreshnessLine: string;
  uncertaintyCue?: string;
} {
  const surfacingBullets = [
    evidenceReadinessBullet(input.trustStatus),
    capabilityAlignmentBullet(input.fitStatus),
    suggestedMoveBullet(input.recruiterAction)
  ];

  const signalFreshnessLine = `Applicant row last reflected in ATS sync ${formatRecruiterDateTime(input.lastActivityAt)}.`;

  let uncertaintyCue: string | undefined;
  if (input.trustStatus === "needs_context") {
    uncertaintyCue =
      "Limited signal confidence from sparse operational detail in this packet—use clarification before narrowing interpretation.";
  } else if (input.trustStatus === "clarify" && input.fitStatus === "clarify") {
    uncertaintyCue =
      "Evidence specificity and scope alignment remain ambiguous—a short clarification pass improves recruiter confidence.";
  } else if (input.fitStatus === "clarify") {
    uncertaintyCue =
      "Role-scope alignment is still emerging—confirm ownership and operating context before acting on alignment alone.";
  }

  return { surfacingBullets, signalFreshnessLine, uncertaintyCue };
}

function evidenceReadinessBullet(trustStatus: TrustStatus): string {
  switch (trustStatus) {
    case "trusted":
      return "Operational detail in submitted materials reads concrete enough for fair prioritization.";
    case "clarify":
      return "Adjacent or promising scope signal—additional context could lift evidence confidence.";
    default:
      return "Packet specificity is thin; route toward clarification-first review rather than fast disposition.";
  }
}

function capabilityAlignmentBullet(fitStatus: FitStatus): string {
  switch (fitStatus) {
    case "strong":
      return "Capability alignment reads strong versus this posting (operational relevance, not employability grading).";
    case "relevant":
      return "Meaningful posted-scope overlap; confirm environment and governance edges in conversation.";
    case "adjacent":
      return "Adjacent capability story—still map transfer and operating scale explicitly.";
    default:
      return "Posted-scope alignment is unclear until role-specific operational detail arrives.";
  }
}

function suggestedMoveBullet(action: RecruiterAction): string {
  switch (action) {
    case "review":
      return "Suggested move: deepen profile review against surfaced evidence bullets.";
    case "outreach":
      return "Suggested move: recruiter outreach anchored to specifics already in packet.";
    case "clarify":
      return "Suggested move: one-click templated clarification (ownership, scope, or implementation depth).";
    default:
      return "Suggested move: hold in queue—no automated rejection or suppression.";
  }
}
