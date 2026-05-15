import Link from "next/link";
import type { CandidateReviewRow, SuggestedAction } from "@/types/domain";
import { Card } from "@/components/ui/card";
import {
  ROLE_ALIGNMENT_LABEL,
  SuggestedActionBadge,
  TrustSignalBadge
} from "@/components/recruiter/trust-first-labels";
import { suggestedActionHref } from "@/lib/recruiter/suggested-action-href";

const actionOrder: SuggestedAction[] = [
  "review_now",
  "start_outreach",
  "review_context",
  "request_clarification",
  "keep_warm"
];

const actionExplain: Record<
  SuggestedAction,
  { headline: string; body: string }
> = {
  review_now: {
    headline: "Review Now",
    body: "Evidence reads cohesive enough to justify an active recruiter read without jumping to rejection or automation."
  },
  start_outreach: {
    headline: "Start Outreach",
    body: "Specificity warrants a respectful note—still confirm scope and fairness as you compose."
  },
  review_context: {
    headline: "Review Context",
    body: "Fit or scope may be nuanced; contextual review keeps adjacent experience from being overlooked."
  },
  request_clarification: {
    headline: "Request Clarification",
    body: "A short recruiter-led clarification pass increases fairness—especially when signals are incomplete, not contradictory."
  },
  keep_warm: {
    headline: "Keep Warm",
    body: "Light-touch nurture while evidence or role clarity improves; not a downgrade of the candidate."
  }
};

function CandidateReviewCard({ candidate }: { candidate: CandidateReviewRow }) {
  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_30px_rgba(23,52,100,0.05)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <TrustSignalBadge
              signal={candidate.trustSignal}
              evidenceDepth={candidate.evidenceDepth}
              evidenceDepthExplanation={candidate.evidenceDepthExplanation}
            />
            <SuggestedActionBadge
              action={candidate.suggestedAction}
              href={suggestedActionHref(candidate.suggestedAction, candidate.candidateId)}
            />
          </div>
          <h3 className="mt-4 text-2xl font-bold text-slate-950">{candidate.candidateName}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-700">{candidate.roleSummary}</p>
          <p className="mt-3 text-xs font-semibold text-slate-500">
            {candidate.location} · {candidate.source} · Updated {new Date(candidate.lastUpdated).toLocaleDateString()}
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-500">{candidate.signalFreshnessLine}</p>
          <p className="mt-2 text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
            Role relevance: {ROLE_ALIGNMENT_LABEL[candidate.roleAlignment]}
          </p>
        </div>
        <Link
          href={`/recruiter/candidates/${candidate.candidateId}`}
          className="rounded-full border border-slate-300 bg-white px-4 py-2 text-center text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
          aria-label={`Open profile for ${candidate.candidateName}`}
        >
          Open profile
        </Link>
      </div>

      <div className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-6 text-slate-800">
        <span className="font-bold text-slate-950">Suggested recruiter cadence:</span> {candidate.recommendedAction}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Evidence highlights</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
            {candidate.trustSignals.map((signal) => (
              <li key={signal}>- {signal}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Ambiguity prompts</p>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-700">
            {candidate.clarificationQuestions.map((question) => (
              <li key={question}>- {question}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}

export function CandidateReviewBoard({ candidates }: { candidates: CandidateReviewRow[] }) {
  return (
    <div className="space-y-10">
      {actionOrder.map((action) => {
        const groupedCandidates = candidates.filter((candidate) => candidate.suggestedAction === action);
        const meta = actionExplain[action];

        return (
          <Card key={action}>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">
                  {groupedCandidates.length} candidate{groupedCandidates.length === 1 ? "" : "s"}
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">{meta.headline}</h2>
                <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-600">{meta.body}</p>
              </div>
              <SuggestedActionBadge action={action} />
            </div>
            <div className="mt-6 grid gap-4">
              {groupedCandidates.length > 0 ? (
                groupedCandidates.map((candidate) => <CandidateReviewCard key={candidate.id} candidate={candidate} />)
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-sm text-slate-600">
                  No candidates in this action lane for this view.
                </div>
              )}
            </div>
          </Card>
        );
      })}
    </div>
  );
}
