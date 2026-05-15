import { AppShell } from "@/components/layout/app-shell";
import { DashboardMetricCard } from "@/components/trust/dashboard-metric-card";
import { SignalExplanationCard } from "@/components/trust/signal-explanation-card";
import { hiringIntentProfile } from "@/data/mock-data";

export default function RecruiterEmployerIntentPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Employer Hiring Intent Dashboard</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">{hiringIntentProfile.job.title}</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Help recruiting teams identify whether a role has enough active process evidence to justify candidate outreach
          and follow-up expectations.
        </p>
      </div>
      <section className="mt-8 grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <DashboardMetricCard snapshot={hiringIntentProfile.hiringIntentIndex} />
        <SignalExplanationCard snapshot={hiringIntentProfile.hiringIntentIndex} />
      </section>
    </AppShell>
  );
}
