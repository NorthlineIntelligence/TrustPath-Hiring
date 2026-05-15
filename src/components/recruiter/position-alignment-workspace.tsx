"use client";

import Link from "next/link";
import { useState } from "react";
import { AlignmentOverlayRadarChart } from "@/components/charts/alignment-overlay-radar-chart";
import { TrustRadarChart } from "@/components/charts/trust-radar-chart";
import { TrustIntentPanel } from "@/components/trust/trust-intent-panel";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { FitStatusBadge, EvidenceReadinessBadge } from "@/components/recruiter/triage-signal-badges";
import { FIT_STATUS_LABEL } from "@/lib/recruiter/triage-status";
import type { AlignmentDimension, CandidateReviewRow, JobAlignmentProfile, OpenPosition } from "@/types/domain";

export function PositionAlignmentWorkspace({
  position,
  jobAlignmentProfile,
  candidates,
  candidateAlignmentProfiles
}: {
  position: OpenPosition;
  jobAlignmentProfile: JobAlignmentProfile;
  candidates: CandidateReviewRow[];
  candidateAlignmentProfiles: Record<string, AlignmentDimension[]>;
}) {
  const [selectedCandidateId, setSelectedCandidateId] = useState(candidates[0]?.candidateId ?? "");
  const selectedCandidate = candidates.find((candidate) => candidate.candidateId === selectedCandidateId) ?? candidates[0];
  const selectedCandidateDimensions = selectedCandidate
    ? candidateAlignmentProfiles[selectedCandidate.candidateId] ?? []
    : [];
  const alignmentMatches = candidates.filter((candidate) => candidate.fitStatus === "strong" || candidate.fitStatus === "relevant");
  const applicantsOnRequisition = candidates.length;
  /** Trusted packet specificity + strong/relevant capability band — furthest along without clarification-first routing on evidence. */
  const evidenceReadyAligned = candidates.filter(
    (candidate) =>
      candidate.trustStatus === "trusted" &&
      (candidate.fitStatus === "strong" || candidate.fitStatus === "relevant")
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.08em] text-blue-700">
                {position.atsProvider} · {position.requisitionId}
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">{position.title}</h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {position.department} · {position.location} · {position.employmentType} · {position.compensationRange}
              </p>
            </div>
            <Badge tone="blue">Synced role</Badge>
          </div>
          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">Job description</p>
            <p className="mt-3 text-sm leading-6 text-slate-700">{position.description}</p>
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-700">
            <span className="font-bold text-slate-950">Success summary:</span> {jobAlignmentProfile.successSummary}
          </p>
        </Card>

        <Card>
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">Role review summary</p>
          <div className="mt-5 grid gap-3">
            <div className="rounded-xl bg-slate-50 px-3 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Applicants (ATS)</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-950">{applicantsOnRequisition}</p>
              <p className="mt-2 text-[11px] leading-snug text-slate-500">
                Applications on this requisition with TrustPath overlays—same cohort as the candidate list below.
              </p>
            </div>
            <div className="rounded-xl bg-[#edf9fa] px-3 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Strong / relevant alignment</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-950">{alignmentMatches.length}</p>
              <p className="mt-2 text-[11px] leading-snug text-slate-500">
                Capability band vs. this job (not employability scoring).
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Evidence-ready + aligned</p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-950">{evidenceReadyAligned}</p>
              <p className="mt-2 text-[11px] leading-snug text-slate-600">
                Trusted packet specificity and strong/relevant alignment—furthest along before evidence clarification work.
              </p>
            </div>
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">Layer 3 - Recruiter Context Overlay</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950">Structured inputs beyond the job description</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              These prompts are captured when a new ATS role is synced so the alignment model separates required,
              preferred, trainable, environmental, and clarification-flexible criteria.
            </p>
          </div>
          <button className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-950">
            Edit answers
          </button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {jobAlignmentProfile.recruiterQuestions.map((question) => (
            <div key={question.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <Badge tone="slate">{question.category}</Badge>
              <h3 className="mt-3 text-base font-bold text-slate-950">{question.question}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{question.answer}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[360px_1fr]">
        <Card>
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">Candidate overlay</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">Select candidate</h2>
          <div className="mt-5 max-h-[520px] space-y-3 overflow-y-auto pr-1">
            {candidates.map((candidate) => {
              const isSelected = candidate.candidateId === selectedCandidate?.candidateId;

              return (
                <button
                  key={candidate.id}
                  type="button"
                  onClick={() => setSelectedCandidateId(candidate.candidateId)}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    isSelected ? "border-[#34b0b4] bg-[#edf9fa]" : "border-slate-200 bg-white hover:border-[#34b0b4]"
                  }`}
                >
                  <p className="font-bold text-slate-950">{candidate.candidateName}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <EvidenceReadinessBadge status={candidate.trustStatus} />
                    <FitStatusBadge status={candidate.fitStatus} />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-600">{candidate.roleSummary}</p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
                    {FIT_STATUS_LABEL[candidate.fitStatus]} alignment
                  </p>
                </button>
              );
            })}
          </div>
          {selectedCandidate && (
            <Link
              href={`/recruiter/candidates/${selectedCandidate.candidateId}`}
              className="mt-5 inline-flex rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
            >
              Open candidate details
            </Link>
          )}
        </Card>

        {selectedCandidate ? (
          <AlignmentOverlayRadarChart
            title="Job Target vs Candidate Alignment"
            jobDimensions={jobAlignmentProfile.dimensions}
            candidateDimensions={selectedCandidateDimensions}
            candidateName={selectedCandidate.candidateName}
          />
        ) : (
          <TrustRadarChart title="Job Alignment Radar" dimensions={jobAlignmentProfile.dimensions} />
        )}
      </div>
      {selectedCandidate && <TrustIntentPanel candidate={selectedCandidate} />}
    </div>
  );
}
