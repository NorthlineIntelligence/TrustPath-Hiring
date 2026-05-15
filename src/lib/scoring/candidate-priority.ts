import type {
  CandidatePriorityCategory,
  CandidatePriorityComposition,
  ScoreSnapshot
} from "@/types/domain";

export const candidatePriorityWeights = {
  alignmentConfidence: 0.4,
  clarificationPotential: 0.25,
  engagementSignals: 0.2,
  verificationConfidence: 0.15
} as const;

export function calculateCandidatePriorityComposition(input: {
  alignmentIndex: ScoreSnapshot;
  clarificationPotentialIndex: ScoreSnapshot;
  intentIndex: ScoreSnapshot;
  verificationIndex: ScoreSnapshot;
}): CandidatePriorityComposition {
  const compositeScore = Math.round(
    input.alignmentIndex.score * candidatePriorityWeights.alignmentConfidence +
      input.clarificationPotentialIndex.score * candidatePriorityWeights.clarificationPotential +
      input.intentIndex.score * candidatePriorityWeights.engagementSignals +
      input.verificationIndex.score * candidatePriorityWeights.verificationConfidence
  );

  return {
    alignmentConfidence: input.alignmentIndex.score,
    clarificationPotential: input.clarificationPotentialIndex.score,
    engagementSignals: input.intentIndex.score,
    verificationConfidence: input.verificationIndex.score,
    compositeScore
  };
}

export function getCandidatePriorityCategory(score: number): CandidatePriorityCategory {
  if (score >= 80) {
    return "High Priority — Active Alignment";
  }

  if (score >= 60) {
    return "High Potential — Clarification Recommended";
  }

  if (score >= 40) {
    return "Emerging Potential — Additional Signals Needed";
  }

  return "Limited Current Signals";
}

export function getCategoryGuidance(category: CandidatePriorityCategory) {
  const guidance = {
    "High Priority — Active Alignment": {
      explanation:
        "Strong combination of alignment, responsiveness, engagement, and verification confidence. This is still a human-review signal, not a candidate ranking.",
      action: "Review current evidence and consider timely recruiter outreach."
    },
    "High Potential — Clarification Recommended": {
      explanation:
        "Meaningful alignment is present, and one conversation could substantially increase confidence. This group should receive active recruiter attention.",
      action: "Send a clarification request focused on experience depth, ownership, or transferable context."
    },
    "Emerging Potential — Additional Signals Needed": {
      explanation:
        "Partial alignment or incomplete evidence is available. The candidate remains reviewable and may need more context before prioritization.",
      action: "Look for additional resume, portfolio, application, or response evidence before deciding next steps."
    },
    "Limited Current Signals": {
      explanation:
        "Current evidence is limited or unclear. This does not indicate a weak candidate; it means TrustPath has insufficient signal quality today.",
      action: "Keep searchable and reviewable, and consider lightweight clarification if alignment evidence appears later."
    }
  } satisfies Record<CandidatePriorityCategory, { explanation: string; action: string }>;

  return guidance[category];
}
