import { AppShell } from "@/components/layout/app-shell";
import { SignalExplanationCard } from "@/components/trust/signal-explanation-card";
import { Card } from "@/components/ui/card";
import { hiringIntentProfile } from "@/data/mock-data";

const categories = [
  "Role activity signals",
  "Recruiter responsiveness signals",
  "Role structure signals",
  "Market and external signals",
  "Candidate outcome signals"
];

export default function EmployerHiringIntentPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Employer Hiring Intent View</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">How active is this hiring process?</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          TrustPath does not label jobs as real or not real. It explains current evidence about employer activity,
          responsiveness, process structure, and outcomes.
        </p>
      </div>
      <section className="mt-8">
        <SignalExplanationCard snapshot={hiringIntentProfile.hiringIntentIndex} />
      </section>
      <section className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        {categories.map((category) => (
          <Card key={category}>
            <h3 className="text-lg font-bold text-slate-950">{category}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Evidence is displayed with source, freshness, confidence, and missing data where available.
            </p>
          </Card>
        ))}
      </section>
    </AppShell>
  );
}
