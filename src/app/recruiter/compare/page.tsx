import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { RecruiterCompareBoard } from "@/components/recruiter/recruiter-compare-board";
import { candidateAlignmentProfiles, candidateReviewRows, openPositions } from "@/data/mock-data";

export default async function RecruiterComparePage({
  searchParams
}: {
  searchParams: Promise<{ job?: string; ids?: string }>;
}) {
  const { job: jobIdParam = "", ids: idsParam = "" } = await searchParams;

  const job = openPositions.find((position) => position.id === jobIdParam.trim());
  const requestedIds = idsParam
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean)
    .slice(0, 4);

  if (!job || requestedIds.length === 0) {
    redirect("/recruiter");
  }

  const matchedRows = requestedIds.flatMap((id) =>
    candidateReviewRows.filter((row) => row.candidateId === id && row.jobId === job.id)
  );

  if (matchedRows.length === 0) {
    redirect("/recruiter");
  }

  return (
    <AppShell>
      <Link
        href="/recruiter"
        className="mb-6 inline-flex rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
      >
        Back to ATS review
      </Link>

      <div className="mb-8 flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-blue-700">Candidate comparison workspace</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">{job.title}</h1>
          <p className="mt-2 text-sm text-slate-600">
            {job.department} · {job.location} · Req {job.requisitionId}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
          <Link
            href={`/recruiter/positions/${job.id}`}
            className="rounded-full border border-slate-300 px-5 py-2.5 text-center text-sm font-bold text-slate-950 transition hover:border-[#34b0b4]"
          >
            Job alignment overlay
          </Link>
          <Link
            href="/recruiter/clarification"
            className="rounded-full border border-[#2557a7] px-5 py-2.5 text-center text-sm font-bold text-[#2557a7] transition hover:bg-[#e8f0ff]"
          >
            Clarification queue
          </Link>
        </div>
      </div>

      <RecruiterCompareBoard
        job={job}
        reviewsByCandidateId={matchedRows}
        alignmentByCandidateId={candidateAlignmentProfiles}
      />
    </AppShell>
  );
}
