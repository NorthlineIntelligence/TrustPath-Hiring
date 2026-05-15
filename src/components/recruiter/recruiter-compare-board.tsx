import Link from "next/link";
import type { AlignmentDimension, CandidateReviewRow, OpenPosition } from "@/types/domain";
import { TrustRadarChart } from "@/components/charts/trust-radar-chart";
import { Card } from "@/components/ui/card";
import {
  ROLE_ALIGNMENT_LABEL,
  SuggestedActionBadge,
  TrustSignalBadge
} from "@/components/recruiter/trust-first-labels";
import { suggestedActionHref } from "@/lib/recruiter/suggested-action-href";

function CompareEvidencePanel({
  alignmentDimensions,
  review
}: {
  alignmentDimensions: AlignmentDimension[];
  review: CandidateReviewRow;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Packet evidence confidence</p>
        <p className="mt-2 text-sm font-semibold text-slate-900">{review.evidenceConfidence} interpretability band</p>
        <p className="mt-1 text-xs text-slate-500">Operational packet read—not interpersonal trust scoring.</p>
      </div>
      {review.trustSignals.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Contributing coherence signals</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-slate-600">
            {review.trustSignals.slice(0, 4).map((signal) => (
              <li key={signal}>{signal}</li>
            ))}
          </ul>
        </div>
      )}
      {review.clarificationQuestions.length > 0 && (
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-600">Clarification prompts</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-slate-600">
            {review.clarificationQuestions.slice(0, 3).map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </div>
      )}
      <TrustRadarChart compact title="Alignment shape" dimensions={alignmentDimensions} />
      <p className="text-[11px] leading-4 text-slate-500">
        Dimensional detail supports explainability inside the candidate profile—not automated ranking.
      </p>
    </div>
  );
}

export function RecruiterCompareBoard({
  job,
  reviewsByCandidateId,
  alignmentByCandidateId
}: {
  job: OpenPosition;
  reviewsByCandidateId: CandidateReviewRow[];
  alignmentByCandidateId: Record<string, AlignmentDimension[]>;
}) {
  return (
    <>
      <p className="text-sm leading-6 text-slate-600">
        Side-by-side prioritization read: evidence specificity, capability alignment cues, and recruiter guidance—never an auto-rank or
        disqualification.
      </p>
      <div className="mt-8 grid gap-6 xl:grid-cols-2 2xl:grid-cols-4">
        {reviewsByCandidateId.map((review) => {
          const alignmentDimensions = alignmentByCandidateId[review.candidateId] ?? [];

          return (
            <Card key={review.id} className="flex h-full flex-col border-slate-200 bg-white p-5 shadow-sm">
              <div className="border-b border-slate-100 pb-4">
                <p className="text-lg font-bold leading-snug text-slate-950">{review.candidateName}</p>
                <p className="mt-1 text-xs leading-5 text-slate-600">{review.roleSummary}</p>
                <p className="mt-1 text-xs font-semibold text-slate-500">{review.location}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <TrustSignalBadge
              signal={review.trustSignal}
              evidenceDepth={review.evidenceDepth}
              evidenceDepthExplanation={review.evidenceDepthExplanation}
            />
                  <SuggestedActionBadge
                    action={review.suggestedAction}
                    href={suggestedActionHref(review.suggestedAction, review.candidateId)}
                  />
                </div>
              </div>
              <div className="mt-4 flex-1 space-y-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Signal freshness</p>
                  <p className="mt-2 text-xs leading-5 text-slate-600">{review.signalFreshnessLine}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Why surfaced</p>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-5 text-slate-700">
                    {review.surfacingBullets.slice(0, 2).map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-[#e0e8f5] bg-[#fbfcfe] p-3 text-sm leading-5 text-slate-900">
                  <span className="font-bold text-slate-950">Suggested recruiter move:</span> {review.recommendedAction}
                </div>
                {review.candidateContextSnippet && (
                  <p className="text-xs leading-5 text-slate-600">{review.candidateContextSnippet}</p>
                )}
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
                    Role alignment ({ROLE_ALIGNMENT_LABEL[review.roleAlignment]})
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-700">{review.roleAlignmentExplanation}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Evidence readiness rationale</p>
                  <p className="mt-2 text-xs leading-5 text-slate-700">{review.trustSignalExplanation}</p>
                </div>
                <CompareEvidencePanel alignmentDimensions={alignmentDimensions} review={review} />
              </div>
              <div className="mt-5 flex flex-col gap-2 border-t border-slate-100 pt-4">
                <Link
                  href={`/recruiter/candidates/${review.candidateId}`}
                  className="rounded-full border border-[#34b0b4] bg-[#34b0b4] px-4 py-2 text-center text-sm font-bold text-white transition hover:bg-[#2a9ea2]"
                >
                  Open full candidate profile
                </Link>
                <Link
                  href={`/recruiter/positions/${job.id}`}
                  className="rounded-full border border-slate-300 px-4 py-2 text-center text-sm font-bold text-slate-800 transition hover:border-[#34b0b4]"
                >
                  View job alignment overlay
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
