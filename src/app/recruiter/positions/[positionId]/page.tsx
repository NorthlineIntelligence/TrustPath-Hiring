import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { PositionAlignmentWorkspace } from "@/components/recruiter/position-alignment-workspace";
import {
  candidateAlignmentProfiles,
  candidateReviewRows,
  jobAlignmentProfiles,
  openPositions
} from "@/data/mock-data";

export default async function PositionDetailPage({
  params
}: {
  params: Promise<{ positionId: string }>;
}) {
  const { positionId } = await params;
  const position = openPositions.find((item) => item.id === positionId);
  const jobAlignmentProfile = jobAlignmentProfiles.find((item) => item.jobId === positionId);

  if (!position || !jobAlignmentProfile) {
    notFound();
  }

  const candidates = candidateReviewRows.filter((candidate) => candidate.jobId === position.id);

  return (
    <AppShell>
      <Link
        href="/recruiter"
        className="mb-6 inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
      >
        Back to open position review
      </Link>
      <PositionAlignmentWorkspace
        position={position}
        jobAlignmentProfile={jobAlignmentProfile}
        candidates={candidates}
        candidateAlignmentProfiles={candidateAlignmentProfiles}
      />
    </AppShell>
  );
}
