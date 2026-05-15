import type {
  ConfidenceLevel,
  ReviewStatus,
  ScoreExplanation,
  ScoreSnapshot,
  Signal
} from "@/types/domain";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export type ScoringConfig = {
  halfLifeDays: number;
  minimumCoverage: number;
  expectedSignalLabels: string[];
};

export type ScoreInput = {
  label: string;
  signals: Signal[];
  config: ScoringConfig;
  now?: Date;
  reviewStatus?: ReviewStatus;
};

const clamp = (value: number, min = 0, max = 100) =>
  Math.min(max, Math.max(min, value));

export function getRecencyMultiplier(observedAt: string, halfLifeDays: number, now = new Date()) {
  const ageDays = Math.max(0, (now.getTime() - new Date(observedAt).getTime()) / DAY_IN_MS);
  return Math.pow(0.5, ageDays / halfLifeDays);
}

function getFreshness(signals: Signal[], now = new Date()) {
  if (signals.length === 0) {
    return "No recent evidence available";
  }

  const newest = signals
    .map((signal) => new Date(signal.observedAt).getTime())
    .sort((a, b) => b - a)[0];
  const ageDays = Math.round((now.getTime() - newest) / DAY_IN_MS);

  if (ageDays <= 1) {
    return "Updated within the last day";
  }

  if (ageDays <= 7) {
    return `Updated ${ageDays} days ago`;
  }

  return `Most recent signal is ${ageDays} days old`;
}

function getConfidence(score: number, coverage: number, averageQuality: number): ConfidenceLevel {
  if (coverage >= 0.75 && averageQuality >= 0.75 && score >= 65) {
    return "High";
  }

  if (coverage >= 0.45 && averageQuality >= 0.5) {
    return "Medium";
  }

  return "Needs clarification";
}

function buildExplanation(signals: Signal[], missingData: string[], scoreLabel: string): ScoreExplanation {
  const positiveSignals = signals
    .filter((signal) => signal.direction === "positive")
    .slice(0, 5)
    .map((signal) => ({
      label: signal.label,
      explanation: signal.explanation,
      source: signal.source
    }));

  const riskFactors = signals
    .filter((signal) => signal.direction === "risk")
    .slice(0, 5)
    .map((signal) => ({
      label: signal.label,
      explanation: signal.explanation,
      mitigation: "Create a clarification opportunity before changing process priority."
    }));

  return {
    summary: `${scoreLabel} reflects available evidence, signal freshness, source quality, and missing context. It is a decision-support signal for human review, not a hiring decision.`,
    positiveSignals,
    riskFactors,
    missingData
  };
}

export function calculateScoreSnapshot({
  label,
  signals,
  config,
  now = new Date(),
  reviewStatus = "Pending review"
}: ScoreInput): ScoreSnapshot {
  const weightedPositive = signals.reduce((total, signal) => {
    const directionMultiplier =
      signal.direction === "positive" ? 1 : signal.direction === "risk" ? -0.65 : 0;
    const recency = getRecencyMultiplier(signal.observedAt, config.halfLifeDays, now);

    return total + signal.weight * signal.quality * recency * directionMultiplier;
  }, 0);

  const possibleWeight = signals.reduce((total, signal) => {
    const recency = getRecencyMultiplier(signal.observedAt, config.halfLifeDays, now);
    return total + Math.abs(signal.weight) * recency;
  }, 0);

  const normalized = possibleWeight === 0 ? 0 : ((weightedPositive / possibleWeight + 1) / 2) * 100;
  const presentLabels = new Set(signals.map((signal) => signal.label));
  const missingData = config.expectedSignalLabels.filter((expected) => !presentLabels.has(expected));
  const coverage =
    config.expectedSignalLabels.length === 0
      ? 1
      : (config.expectedSignalLabels.length - missingData.length) / config.expectedSignalLabels.length;
  const averageQuality =
    signals.length === 0
      ? 0
      : signals.reduce((total, signal) => total + signal.quality, 0) / signals.length;

  const score = clamp(Math.round(normalized * Math.min(1, coverage / config.minimumCoverage)));

  return {
    label,
    score,
    confidence: getConfidence(score, coverage, averageQuality),
    signalFreshness: getFreshness(signals, now),
    lastUpdatedAt: now.toISOString(),
    sourceSystems: [...new Set(signals.map((signal) => signal.source))],
    reviewStatus,
    explanation: buildExplanation(signals, missingData, label)
  };
}

export const defaultScoringConfigs = {
  intent: {
    halfLifeDays: 21,
    minimumCoverage: 0.45,
    expectedSignalLabels: [
      "Job description engagement",
      "Return visit",
      "Tailored resume",
      "Specific custom answer",
      "Recruiter response time",
      "Scheduling responsiveness"
    ]
  },
  alignment: {
    halfLifeDays: 90,
    minimumCoverage: 0.5,
    expectedSignalLabels: [
      "Direct Experience",
      "Capability Transferability",
      "Functional Depth",
      "Operational Scope Alignment",
      "Work Environment Alignment"
    ]
  },
  verification: {
    halfLifeDays: 120,
    minimumCoverage: 0.4,
    expectedSignalLabels: [
      "Verified email ownership",
      "Verified phone",
      "Timeline consistency",
      "Portfolio consistency",
      "Reachability"
    ]
  },
  hiringIntent: {
    halfLifeDays: 30,
    minimumCoverage: 0.5,
    expectedSignalLabels: [
      "Recent recruiter review",
      "Recent outreach",
      "Interview activity",
      "Budget approved",
      "Hiring manager assigned",
      "Candidate status updates"
    ]
  }
} satisfies Record<string, ScoringConfig>;
