import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { RecruiterReviewPanel } from "@/components/recruiter/recruiter-review-panel";
import { ApplicationResumeAccess } from "@/components/recruiter/application-resume-access";
import { CandidateReviewProfileView } from "@/components/recruiter/candidate-review-profile-view";
import { TrustRadarChart } from "@/components/charts/trust-radar-chart";
import { DashboardMetricCard } from "@/components/trust/dashboard-metric-card";
import { SignalExplanationCard } from "@/components/trust/signal-explanation-card";
import { TrustIntentPanel } from "@/components/trust/trust-intent-panel";
import { Card } from "@/components/ui/card";
import { getMockApplicationResume } from "@/data/mock-application-resumes";
import {
  candidateReviewRows,
  candidateTrustProfiles,
  findJobAlignmentProfile,
  getCandidateAlignmentDimensions,
  openPositions,
  recruiter
} from "@/data/mock-data";

export default async function CandidateDetailPage({ params }: { params: Promise<{ candidateId: string }> }) {
  const { candidateId } = await params;

  const reviewRows = candidateReviewRows.filter((row) => row.candidateId === candidateId);
  const profile = candidateTrustProfiles.find((item) => item.candidate.id === candidateId);

  /** Trust-first ATS applications take precedence—multi-position-aware profile overlay. */
  if (reviewRows.length > 0) {
    const applications = reviewRows.flatMap((row) => {
      const position = openPositions.find((p) => p.id === row.jobId);
      const jobProfile = findJobAlignmentProfile(row.jobId);
      if (!position || !jobProfile) {
        return [];
      }
      return [
        {
          row,
          positionLabel: `${position.title} · ${position.requisitionId}`,
          jobDimensions: jobProfile.dimensions,
          candidateDimensions: getCandidateAlignmentDimensions(row.candidateId, row.jobId),
          resume: getMockApplicationResume(row.id) ?? null,
          actingRecruiter: recruiter
        }
      ];
    });

    if (applications.length === 0) {
      notFound();
    }

    return (
      <AppShell>
        <Suspense fallback={<p className="text-sm text-slate-600">Loading candidate profile…</p>}>
          <CandidateReviewProfileView applications={applications} />
        </Suspense>
      </AppShell>
    );
  }

  if (!profile) {
    notFound();
  }

  const legacyResumeApplication =
    candidateReviewRows.find((row) => row.candidateId === profile.candidate.id && row.jobId === profile.job.id) ??
    candidateReviewRows.find((row) => row.candidateId === profile.candidate.id);
  const legacyResume = legacyResumeApplication ? getMockApplicationResume(legacyResumeApplication.id) : undefined;
  const legacyTrustStatus = legacyResumeApplication?.trustStatus ?? "needs_context";
  const legacyFitStatus = legacyResumeApplication?.fitStatus ?? "clarify";
  const legacyRecruiterAction = legacyResumeApplication?.recruiterAction ?? "review";

  return (
    <AppShell>
      <Link
        href="/recruiter"
        className="mb-6 inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
      >
        Back to candidates
      </Link>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Candidate detail</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">{profile.candidate.name}</h1>
        <p className="mt-3 max-w-3xl text-slate-600">{profile.candidate.headline}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <ApplicationResumeAccess
            resume={legacyResume ?? null}
            candidateName={profile.candidate.name}
            applicationKey={`legacy:${profile.candidate.id}`}
          />
          <RecruiterReviewPanel
            applicationKey={`legacy:${profile.candidate.id}`}
            candidateId={profile.candidate.id}
            candidateName={profile.candidate.name}
            trustStatus={legacyTrustStatus}
            fitStatus={legacyFitStatus}
            recruiterAction={legacyRecruiterAction}
            actingRecruiter={recruiter}
            initialHumanReview={legacyResumeApplication?.humanReview}
            initialAuditEvents={legacyResumeApplication?.humanReviewAuditEvents}
          />
        </div>
      </div>
      <section className="mt-8 grid gap-6 lg:grid-cols-3">
        <DashboardMetricCard snapshot={profile.intentIndex} />
        <DashboardMetricCard snapshot={profile.alignmentIndex} />
        <DashboardMetricCard snapshot={profile.verificationIndex} />
      </section>
      <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_0.75fr]">
        <TrustRadarChart title="Candidate Alignment Radar" dimensions={profile.alignmentIndex.dimensions} />
        <Card>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Recruiter accountability</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">Clarification-first overlays</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Transparent hiring intelligence routes ambiguous evidence toward lightweight clarification—not automated rejection or quiet
            suppression.
          </p>
          <div className="mt-5 rounded-2xl border border-violet-100 bg-violet-50/50 p-4 text-sm leading-6 text-slate-800">
            Example prompt: clarify enterprise data-governance ownership scope without implying doubt about candidate integrity.
          </div>
        </Card>
      </section>
      <section className="mt-8">
        <TrustIntentPanel
          snapshots={{
            intentIndex: profile.intentIndex,
            verificationIndex: profile.verificationIndex,
            clarificationScore: 78
          }}
        />
      </section>
      <section className="mt-8">
        <SignalExplanationCard snapshot={profile.alignmentIndex} />
      </section>
    </AppShell>
  );
}
