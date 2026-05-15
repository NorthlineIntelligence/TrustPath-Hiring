import Link from "next/link";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardMetricCard } from "@/components/trust/dashboard-metric-card";
import { SignalExplanationCard } from "@/components/trust/signal-explanation-card";
import { Card } from "@/components/ui/card";
import { hiringIntentProfile } from "@/data/mock-data";

export default function CandidateJobTrustPage() {
  return (
    <AppShell>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Job Trust Dashboard</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">{hiringIntentProfile.job.title}</h1>
          <p className="mt-3 max-w-3xl text-slate-600">
            This role currently shows employer hiring intent based on recent activity signals, process structure, and
            candidate outcome evidence.
          </p>
        </div>
        <Link href="/candidate/employer-intent" className="rounded-full bg-slate-950 px-5 py-3 text-sm font-bold text-white">
          View employer intent
        </Link>
      </div>
      <section className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <DashboardMetricCard snapshot={hiringIntentProfile.hiringIntentIndex} />
        <SignalExplanationCard snapshot={hiringIntentProfile.hiringIntentIndex} />
      </section>
      <section className="mt-8 grid gap-6 md:grid-cols-3">
        <Card>
          <h3 className="text-xl font-bold text-slate-950">Positive signals</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">Recent recruiter review, outreach, and interview activity.</p>
        </Card>
        <Card>
          <h3 className="text-xl font-bold text-slate-950">Risk factors</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">Some candidate status updates exceeded the response target.</p>
        </Card>
        <Card>
          <h3 className="text-xl font-bold text-slate-950">Missing data</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600">Offer completion and satisfaction outcomes are not yet connected.</p>
        </Card>
      </section>
    </AppShell>
  );
}
