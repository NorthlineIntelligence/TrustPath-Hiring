import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { ScrollToClarificationCandidate } from "@/components/recruiter/scroll-to-clarification-card";
import { ClarificationCard } from "@/components/trust/clarification-card";
import { clarificationRequests } from "@/data/mock-data";

export default async function ClarificationQueuePage({
  searchParams
}: {
  searchParams: Promise<{ candidate?: string }>;
}) {
  const { candidate } = await searchParams;

  return (
    <AppShell>
      <ScrollToClarificationCandidate candidateId={candidate} />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Clarification queue</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Create conversations before decisions</h1>
          <p className="mt-3 max-w-3xl text-slate-600">
            Candidates appear here when available evidence suggests they may be qualified but important context is missing.
          </p>
        </div>
        <Link
          href={candidate ? `/recruiter/outreach?candidate=${encodeURIComponent(candidate)}` : "/recruiter/outreach"}
          className="rounded-full bg-[#34b0b4] px-5 py-3 text-sm font-bold text-[#173464] shadow-sm transition hover:bg-[#2f9fa3]"
        >
          Draft outreach
        </Link>
      </div>
      <section className="mt-8 grid gap-6">
        {clarificationRequests.map((request) => (
          <ClarificationCard key={request.id} request={request} />
        ))}
      </section>
    </AppShell>
  );
}
