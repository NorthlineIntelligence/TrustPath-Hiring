"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { AlignmentOverlayRadarChart } from "@/components/charts/alignment-overlay-radar-chart";
import { DashboardMetricCard } from "@/components/trust/dashboard-metric-card";
import { SignalExplanationCard } from "@/components/trust/signal-explanation-card";
import { TrustIntentPanel } from "@/components/trust/trust-intent-panel";
import { Card } from "@/components/ui/card";
import { ApplicationResumeAccess } from "@/components/recruiter/application-resume-access";
import { RecruiterReviewPanel } from "@/components/recruiter/recruiter-review-panel";
import {
  RoleAlignmentBadge,
  SuggestedActionBadge,
  ROLE_ALIGNMENT_LABEL,
  TRUST_SIGNAL_LABEL
} from "@/components/recruiter/trust-first-labels";
import { FitStatusBadge, RecruiterActionBadge, EvidenceReadinessBadge } from "@/components/recruiter/triage-signal-badges";
import { suggestedActionHref } from "@/lib/recruiter/suggested-action-href";
import { formatRecruiterDateTime } from "@/lib/format/datetime";
import { RECRUITER_ACTION_LABEL } from "@/lib/recruiter/triage-status";
import { EVIDENCE_DEPTH_LABEL, EVIDENCE_DEPTH_TOOLTIP } from "@/lib/recruiter/evidence-depth";
import type { AlignmentDimension, ApplicationResumeAttachment, CandidateReviewRow, RoleAlignment } from "@/types/domain";

const FIT_IN_PLAIN_ENGLISH: Record<RoleAlignment, string> = {
  strong_match: "Posted-scope alignment reads strong versus what’s on paper for this req.",
  relevant_match: "Meaningful overlap with the hiring profile—still confirm edge cases live in interview.",
  potential_match: "Could map—needs explicit mapping conversation from adjacent work to operating scope.",
  adjacent_experience: "Related capability story; translate day-to-day environment and tooling deliberately.",
  needs_more_context: "Operational scope ambiguous until the candidate clarifies responsibilities and scale."
};

export type CandidateReviewApplicationPack = {
  row: CandidateReviewRow;
  positionLabel: string;
  jobDimensions: AlignmentDimension[];
  candidateDimensions: AlignmentDimension[];
  resume: ApplicationResumeAttachment | null;
  actingRecruiter: { id: string; name: string };
};

export function CandidateReviewProfileView({ applications }: { applications: CandidateReviewApplicationPack[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedReviewId = useMemo(() => {
    const fromQuery = searchParams.get("application")?.trim();
    if (fromQuery && applications.some((item) => item.row.id === fromQuery)) {
      return fromQuery;
    }
    return applications[0]?.row.id ?? "";
  }, [applications, searchParams]);

  const selected = useMemo(
    () => applications.find((item) => item.row.id === selectedReviewId) ?? applications[0],
    [applications, selectedReviewId]
  );

  const onSelectApplication = useCallback(
    (reviewId: string) => {
      const query = new URLSearchParams({ application: reviewId });
      router.replace(`${pathname}?${query.toString()}`, { scroll: false });
    },
    [pathname, router]
  );

  if (!selected) {
    return null;
  }

  const reviewRow = selected.row;

  return (
    <>
      <Link
        href="/recruiter"
        className="mb-6 inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
      >
        Back to candidates
      </Link>

      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Candidate profile</p>
        <div className="mt-2 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-950">{reviewRow.candidateName}</h1>
            <p className="mt-3 max-w-3xl text-slate-600">{reviewRow.roleSummary}</p>
          </div>
          <div className="flex min-w-[min(100%,22rem)] flex-col gap-2">
            <label htmlFor="candidate-position-select" className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">
              Applied position
            </label>
            <select
              id="candidate-position-select"
              value={selectedReviewId}
              onChange={(event) => onSelectApplication(event.target.value)}
              className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm outline-none transition focus:border-[#34b0b4] focus:ring-2 focus:ring-[#34b0b4]/30"
            >
              {applications.map((item) => (
                <option key={item.row.id} value={item.row.id}>
                  {item.positionLabel}
                </option>
              ))}
            </select>
            <p className="text-xs leading-5 text-slate-500">
              Swap postings to compare evidence readiness, capability alignment, and clarification prompts across applications—overlay
              only, ATS remains system of record.
            </p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <EvidenceReadinessBadge status={reviewRow.trustStatus} />
          <FitStatusBadge status={reviewRow.fitStatus} />
          <RecruiterActionBadge action={reviewRow.recruiterAction} candidateId={reviewRow.candidateId} />
          <ApplicationResumeAccess
            resume={selected.resume}
            candidateName={reviewRow.candidateName}
            applicationKey={selectedReviewId}
          />
          <RecruiterReviewPanel
            key={selectedReviewId}
            applicationKey={selectedReviewId}
            candidateId={reviewRow.candidateId}
            candidateName={reviewRow.candidateName}
            trustStatus={reviewRow.trustStatus}
            fitStatus={reviewRow.fitStatus}
            recruiterAction={reviewRow.recruiterAction}
            actingRecruiter={selected.actingRecruiter}
            initialHumanReview={reviewRow.humanReview}
            initialAuditEvents={reviewRow.humanReviewAuditEvents}
          />
        </div>

        <Card className="mt-6 border-slate-200 bg-gradient-to-br from-white to-slate-50/90 p-5 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Signal freshness</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">{reviewRow.signalFreshnessLine}</p>

          <div className="mt-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Why surfaced now</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-snug text-slate-700">
              {reviewRow.surfacingBullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          {reviewRow.uncertaintyCue ? (
            <div className="mt-4 border-l-4 border-violet-200 bg-violet-50/60 px-3 py-2 text-sm leading-snug text-violet-950">
              <span className="font-semibold">Uncertainty visible: </span>
              {reviewRow.uncertaintyCue}
            </div>
          ) : null}

          <div className="mt-5 rounded-xl border border-slate-200 bg-white/90 px-3 py-3">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">Suggested next step</p>
            <p className="mt-1 text-base font-semibold text-slate-950">
              → {RECRUITER_ACTION_LABEL[reviewRow.recruiterAction]}
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-600">{reviewRow.recommendedAction}</p>
          </div>
        </Card>
      </div>

      <section aria-labelledby="trust-heading" className="mt-10 scroll-mt-24 space-y-4">
        <h2 id="trust-heading" className="text-2xl font-bold text-slate-950">
          1. Evidence readiness &amp; packet specificity
        </h2>

        <Card className="border-[#9fb4f3] bg-gradient-to-br from-[#f8f9ff] via-[#fafcff] to-[#f3f6ff] shadow-sm ring-1 ring-[#c7d2fe]/50">
          <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#1e3360]/80">Evidence readiness snapshot</p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-3xl font-bold tracking-tight text-[#14254a]">{TRUST_SIGNAL_LABEL[reviewRow.trustSignal]}</p>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                How coherent and concrete résumé + application materials read for this req—packet specificity, not a character
                assessment.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-2 rounded-2xl border border-[#c7d2fe] bg-white/90 px-5 py-4 shadow-xs">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">How specific the paperwork is</p>
              <p className="text-xl font-bold text-slate-950">{EVIDENCE_DEPTH_LABEL[reviewRow.evidenceDepth]}</p>
              <p className="max-w-xs text-xs leading-5 text-slate-600">{EVIDENCE_DEPTH_TOOLTIP[reviewRow.evidenceDepth]}</p>
            </div>
          </div>
        </Card>

        <Card className="border-[#dfe7f9] bg-[#fafcff]">
          <div className="border-b border-slate-200/80 pb-10">
              <h3 className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
                Operational briefing — capability context for this posting
              </h3>
            <div className="mt-4 space-y-1">
              <p className="text-lg font-semibold text-slate-950">
                Role relevance for this posting: {ROLE_ALIGNMENT_LABEL[reviewRow.roleAlignment]}
              </p>
              <p className="max-w-3xl text-sm leading-6 text-slate-600">{FIT_IN_PLAIN_ENGLISH[reviewRow.roleAlignment]}</p>
              <p className="mt-3 max-w-3xl text-xs leading-5 text-slate-500">
                Below is calibration-ready wording for the signal, concrete packet references, and a suggested recruiting move—with
                enough context so you know whether to clarify, screen, escalate, hold, or disposition. You still own the hiring decision.
              </p>
            </div>

            <div className="mt-8 space-y-5">
              <div className="rounded-2xl border border-[#c7d2fe]/60 bg-white/80 px-5 py-5 shadow-xs">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Evidence readiness rationale (&quot;{TRUST_SIGNAL_LABEL[reviewRow.trustSignal]}&quot;)
                </p>
                <details className="mt-3 group">
                  <summary className="cursor-pointer text-sm font-semibold text-[#2557a7] underline-offset-2 hover:underline">
                    Expand recruiter calibration narrative
                  </summary>
                  <p className="mt-3 text-[15px] leading-7 text-slate-900">{reviewRow.recruiterPlainTrustWhy}</p>
                </details>
              </div>
              <div className="rounded-2xl border border-slate-200/90 bg-white/90 px-5 py-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
                  Evidence you can point to (from résumé &amp; application)
                </p>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-800">{reviewRow.recruiterPlainEvidenceNotes}</p>
              </div>
              <div className="rounded-2xl border border-[#14254a]/12 bg-gradient-to-br from-[#eef3fb] via-white to-[#f8fbff] px-5 py-5 shadow-xs ring-1 ring-[#14254a]/5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#475569]">
                  Recommended next recruiting move
                </p>
                <p className="mt-3 text-[15px] leading-7 text-slate-900">{reviewRow.recruiterSuggestedNextStep}</p>
              </div>
            </div>

            <p className="mt-6 text-xs leading-5 text-slate-500">
              Use <span className="font-semibold text-slate-700">View ATS resume</span> to line up dates, titles, and examples with
              what you plan to say.
            </p>
          </div>

          <div className="grid gap-10 pt-10 lg:grid-cols-2 lg:gap-12">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">
                Structured model rationale (technical)
              </h3>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                Narrow system explanation—share when someone wants the literal scoring read, not recruiter shorthand.
              </p>
              <p className="mt-4 text-sm leading-7 text-slate-700">{reviewRow.trustSignalExplanation}</p>
            </div>
            <div className="lg:border-l lg:border-slate-200/80 lg:pl-12">
              <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-slate-500">Facts &amp; tags from the packet</h3>
              <p className="mt-4 text-sm leading-7 text-slate-700">
                <span className="font-semibold text-slate-900">Signal confidence in this read:</span> {reviewRow.evidenceConfidence}.
                Refers to how much interpretive support the packet currently provides—not an assessment of the candidate.
              </p>
              <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white/70 p-4">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">What stood out in the materials</p>
                <p className="mt-2 text-sm leading-7 text-slate-800">{reviewRow.evidenceDepthExplanation}</p>
              </div>
              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Highlight bullets (model)</p>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-slate-700">
                  {reviewRow.trustSignals.map((signal) => (
                    <li key={signal}>{signal}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-6 border-t border-slate-200/70 pt-8 md:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Last updated</p>
              <p className="mt-2 text-sm text-slate-800">{formatRecruiterDateTime(reviewRow.lastUpdated)}</p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Audit trail</p>
              <p className="mt-2 text-sm text-slate-800">
                {reviewRow.auditStatus === "available" ? "Supporting log entries available." : "Log entries pending ingestion."}
              </p>
            </div>
          </div>
        </Card>
        <TrustIntentPanel candidate={reviewRow} />
      </section>

      <section aria-labelledby="alignment-heading" className="mt-12 space-y-4">
        <h2 id="alignment-heading" className="text-2xl font-bold text-slate-950">
          2. Capability alignment — posted-scope relevance
        </h2>
        <Card>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Readable role relevance</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <RoleAlignmentBadge alignment={reviewRow.roleAlignment} />
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-700">{reviewRow.roleAlignmentExplanation}</p>
        </Card>
        <AlignmentOverlayRadarChart
          title="Role target vs candidate alignment"
          jobDimensions={selected.jobDimensions}
          candidateDimensions={selected.candidateDimensions}
          candidateName={reviewRow.candidateName}
        />
        <SignalExplanationCard snapshot={reviewRow.alignmentIndex} />
      </section>

      <section aria-labelledby="clarify-heading" className="mt-12 space-y-4">
        <h2 id="clarify-heading" className="text-2xl font-bold text-slate-950">
          3. Clarification opportunities
        </h2>
        <Card className="border-[#fcd9a8] bg-[#fffaf5]">
          <p className="text-sm leading-6 text-slate-800">
            Incomplete evidence is routed to recruiter-led clarification—not penalized automatically. Useful prompts are below;
            tailor them before sending.
          </p>
        </Card>
        {reviewRow.clarificationQuestions.length > 0 && (
          <Card>
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Suggested questions</p>
            <ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-6 text-slate-700">
              {reviewRow.clarificationQuestions.map((question) => (
                <li key={question}>{question}</li>
              ))}
            </ul>
          </Card>
        )}
        <Card>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Model-identified ambiguity</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
            {reviewRow.needsClarification.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      </section>

      <section aria-labelledby="human-heading" className="mt-12 scroll-mt-24 space-y-4">
        <h2 id="human-heading" className="text-2xl font-bold text-slate-950">
          4. Recruiter notes &amp; human review
        </h2>
        <Card className="border-dashed border-slate-300">
          <p className="text-sm font-semibold text-slate-900">Recruiter-owned notes</p>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Use the recruiter review control at the top to record how you interpreted evidence readiness, capability alignment, and suggested
            next-step signals—human accountability, not system approval.
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Suggested recruiter action</p>
          <div className="mt-2">
            <SuggestedActionBadge
              action={reviewRow.suggestedAction}
              href={suggestedActionHref(reviewRow.suggestedAction, reviewRow.candidateId)}
            />
          </div>
          <p className="mt-3 text-sm text-slate-700">{reviewRow.recommendedAction}</p>
        </Card>
      </section>

      <section aria-labelledby="model-heading" className="mt-12 space-y-4">
        <h2 id="model-heading" className="sr-only">
          Supporting model telemetry
        </h2>
        <details className="group rounded-[1.75rem] border border-slate-200 bg-slate-50/60 p-5">
          <summary className="cursor-pointer text-sm font-bold text-slate-900">
            Show supporting model telemetry (optional)
            <span className="ml-2 text-xs font-normal text-slate-500">—not for leaderboard comparisons</span>
          </summary>
          <div className="mt-6 grid gap-6 lg:grid-cols-4">
            <DashboardMetricCard snapshot={reviewRow.alignmentIndex} />
            <DashboardMetricCard snapshot={reviewRow.clarificationPotentialIndex} />
            <DashboardMetricCard snapshot={reviewRow.intentIndex} />
            <DashboardMetricCard snapshot={reviewRow.verificationIndex} />
          </div>
          <Card className="mt-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Internal composition index</p>
            <h3 className="mt-2 text-2xl font-bold text-slate-950">{reviewRow.composition.compositeScore}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Composite weighting mixes alignment, clarification opportunity, engagement signals, and evidence support indexes.
              Bands above remain the recruiter-facing headline.
            </p>
            <div className="mt-6 grid gap-3 text-xs text-slate-600 md:grid-cols-4">
              <span>Alignment weight: {reviewRow.composition.alignmentConfidence}</span>
              <span>Clarification weight: {reviewRow.composition.clarificationPotential}</span>
              <span>Engagement weight: {reviewRow.composition.engagementSignals}</span>
              <span>Evidence weight: {reviewRow.composition.verificationConfidence}</span>
            </div>
          </Card>
          <Card className="mt-4 border-slate-200 bg-white">
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">Legacy priority category</p>
            <p className="mt-2 text-sm text-slate-700">{reviewRow.category}</p>
            <p className="mt-2 text-xs text-slate-500">{reviewRow.categoryExplanation}</p>
          </Card>
        </details>
      </section>
    </>
  );
}
