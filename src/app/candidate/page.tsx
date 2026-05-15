import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardMetricCard } from "@/components/trust/dashboard-metric-card";
import { Card } from "@/components/ui/card";
import { hiringIntentProfile, resumeAlignmentProfile } from "@/data/mock-data";

export default function CandidatePortalPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Candidate Trust Platform</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Evaluate roles with more transparency</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Understand employer hiring activity, role alignment, application readiness, and honest resume improvements.
        </p>
      </div>
      <section className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <DashboardMetricCard snapshot={hiringIntentProfile.hiringIntentIndex} />
        <Card>
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Application readiness coach</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">{resumeAlignmentProfile.roleTitle}</h2>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            The resume has strong product operations signals. The next best improvement is adding specific, truthful
            context for analytics workflow ownership.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/candidate/job-trust" className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">
              View job trust
            </Link>
            <Link
              href="/candidate/resume-alignment"
              className="rounded-full border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700"
            >
              Review resume alignment
            </Link>
          </div>
        </Card>
      </section>
      <section className="mt-8 grid gap-6 md:grid-cols-3">
        {["Application tracker", "Interview readiness", "Work preferences"].map((title) => (
          <Card key={title}>
            <h3 className="text-xl font-bold text-slate-950">{title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              MVP placeholder showing where candidate-owned workflow guidance will live.
            </p>
          </Card>
        ))}
      </section>
    </AppShell>
  );
}
