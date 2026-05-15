import type { CandidateReviewRow, ScoreSnapshot } from "@/types/domain";
import { Card } from "@/components/ui/card";

/** Level copy avoids “strong hire” implication—signals are interpretability aids only. */
function getSignalClarity(score: number) {
  if (score >= 80) return "Higher clarity";
  if (score >= 60) return "Moderate clarity";
  return "Clarification recommended";
}

function buildSignalsFromReview(candidate: CandidateReviewRow) {
  return [
    {
      label: "Application intent signals",
      value: candidate.intentIndex.score,
      level: getSignalClarity(candidate.intentIndex.score),
      explanation:
        "Role-centric activity cues: responsiveness and completion—not motivation scoring or punitive intent judgments."
    },
    {
      label: "Evidence confidence support",
      value: candidate.verificationIndex.score,
      level: getSignalClarity(candidate.verificationIndex.score),
      explanation: "Chronology coherence, specificity, and internal consistency across packet sources."
    },
    {
      label: "Engagement signal quality",
      value: Math.round((candidate.intentIndex.score + candidate.verificationIndex.score) / 2),
      level: getSignalClarity(Math.round((candidate.intentIndex.score + candidate.verificationIndex.score) / 2)),
      explanation:
        "Concrete detail density in engagements—not AI detection, not authenticity policing, never a rejection trigger."
    },
    {
      label: "Operational responsiveness cues",
      value: candidate.intentIndex.score,
      level: getSignalClarity(candidate.intentIndex.score),
      explanation: "Latency and follow-through hints interpreted cautiously so passive candidates aren’t punished."
    },
    {
      label: "Clarification leverage",
      value: candidate.clarificationPotentialIndex.score,
      level: getSignalClarity(candidate.clarificationPotentialIndex.score),
      explanation:
        "How much recruiter confidence could sharpen from one templated clarification pass—routing, not disqualification."
    }
  ];
}

function buildSignalsFromSnapshots(input: {
  intentIndex: ScoreSnapshot;
  verificationIndex: ScoreSnapshot;
  clarificationScore?: number;
}) {
  const clarificationScore = input.clarificationScore ?? 72;

  return [
    {
      label: "Application intent signals",
      value: input.intentIndex.score,
      level: getSignalClarity(input.intentIndex.score),
      explanation:
        "Role-centric activity cues interpreted as recruiter prioritization overlays, not motivational verdicts."
    },
    {
      label: "Evidence confidence support",
      value: input.verificationIndex.score,
      level: getSignalClarity(input.verificationIndex.score),
      explanation: "Chronology and specificity coherence for packet review."
    },
    {
      label: "Engagement signal quality",
      value: Math.round((input.intentIndex.score + input.verificationIndex.score) / 2),
      level: getSignalClarity(Math.round((input.intentIndex.score + input.verificationIndex.score) / 2)),
      explanation: "Detail density heuristic—explicitly separate from authenticity or AI-use surveillance."
    },
    {
      label: "Operational responsiveness cues",
      value: input.intentIndex.score,
      level: getSignalClarity(input.intentIndex.score),
      explanation: "Timing overlays read conservatively across passive and active pipelines."
    },
    {
      label: "Clarification leverage",
      value: clarificationScore,
      level: getSignalClarity(clarificationScore),
      explanation: "Surface where lightweight clarification boosts interpretability instead of implying suppression."
    }
  ];
}

export function TrustIntentPanel({
  candidate,
  snapshots
}: {
  candidate?: CandidateReviewRow;
  snapshots?: {
    intentIndex: ScoreSnapshot;
    verificationIndex: ScoreSnapshot;
    clarificationScore?: number;
  };
}) {
  const signals = candidate ? buildSignalsFromReview(candidate) : snapshots ? buildSignalsFromSnapshots(snapshots) : [];

  return (
    <Card>
      <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">Layer B — Evidence &amp; engagement</p>
      <h2 className="mt-2 text-2xl font-bold text-slate-950">Separated from capability alignment</h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        These overlays explain packet behavior, responsiveness, and clarification leverage. They never auto-reject, never hide
        candidates, and never assert hiring outcomes—only recruiter prioritization context.
      </p>
      {candidate?.signalFreshnessLine ? (
        <div className="mt-5 rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 to-white px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Signal freshness</p>
          <p className="mt-1 text-sm font-medium text-slate-900">{candidate.signalFreshnessLine}</p>
        </div>
      ) : null}
      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        {signals.map((signal) => (
          <div key={signal.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">{signal.label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-950">{signal.level}</p>
            <p className="mt-1 text-xs font-semibold text-slate-500">Index blend (illustrative): {signal.value}</p>
            <p className="mt-3 text-xs leading-5 text-slate-600">{signal.explanation}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
