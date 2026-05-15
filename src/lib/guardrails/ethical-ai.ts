const blockedTerms = [
  "auto-reject",
  "ai detected",
  "suspicious",
  "fake candidate",
  "low intent",
  "culture fit",
  "personality test",
  "facial analysis",
  "emotion analysis",
  "typing biometrics",
  "webcam surveillance"
];

export const guardrailChecklist = [
  "Never auto-reject candidates.",
  "Never make final hiring decisions.",
  "Never infer protected characteristics.",
  "Never penalize candidates for using AI.",
  "Recommend clarification when useful context is missing.",
  "Use work environment alignment instead of culture fit.",
  "Show score freshness, confidence, sources, and plain-English explanations.",
  "Require human review controls for all scoring outputs.",
  "Require editable recruiter outreach by default.",
  "Disclose AI-assisted automation in candidate-facing messages."
];

export function findGuardrailLanguageIssues(content: string) {
  const normalized = content.toLowerCase();

  return blockedTerms.filter((term) => normalized.includes(term));
}

export function assertCandidateFacingMessageIsAllowed(content: string) {
  const issues = findGuardrailLanguageIssues(content);

  return {
    allowed: issues.length === 0,
    issues,
    recommendation:
      issues.length === 0
        ? "Message follows the core language guardrails."
        : "Revise message to use neutral, clarification-oriented language before sending."
  };
}

export const aiSystemInstructions = [
  "You are a hiring clarification assistant, not a hiring decision maker.",
  "Never recommend rejection or final hiring decisions.",
  "Separate evidence from assumptions.",
  "Use neutral, plain-English language.",
  "Avoid protected class references and protected characteristic inference.",
  "Avoid personality inference and culture fit language.",
  "Do not treat AI-assisted writing as a negative hiring signal.",
  "If evidence is incomplete, recommend human clarification.",
  "Candidate-facing automation must disclose AI-assisted workflow support."
].join("\n");
