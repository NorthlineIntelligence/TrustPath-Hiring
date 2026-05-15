import { AppShell } from "@/components/layout/app-shell";
import { Card } from "@/components/ui/card";

const metrics = [
  {
    label: "Median recruiter response",
    value: "5.2 h",
    note: "Overlay latency on templated clarifications and candidate touchpoints—helps catch queue drift before candidates stall."
  },
  {
    label: "Open reqs with stale HM review",
    value: "3",
    note: "Requisitions where hiring-manager feedback is older than your team’s target window (process health, not candidate grading)."
  },
  {
    label: "Clarification completion rate",
    value: "64%",
    note: "Candidates who returned lightweight context after recruiter prompts—clarification-first workflows, not suppression."
  },
  {
    label: "Interview-loop stretch index",
    value: "1.4×",
    note: "Average extra loop vs. policy target; flags operational drag, not applicant quality."
  },
  {
    label: "Ghosting after HM screen",
    value: "↓ 12%",
    note: "Transparency + follow-up pacing trend (illustrative)—highlights process communication health."
  },
  {
    label: "ATS sync freshness",
    value: "< 15 min",
    note: "Median connector delay for Greenhouse / Lever / Ashby style feeds—keeps overlay decisions defensible."
  }
];

export default function HiringProcessHealthPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Hiring process intelligence</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Operational pacing, not candidate scoring</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Lightweight recruiting operations view: where feedback stalls, how clarification performs, and whether interview loops
          run long. This complements candidate-level evidence overlays—here we diagnose the process itself.
        </p>
      </div>
      <section className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <p className="text-sm font-semibold text-slate-500">{metric.label}</p>
            <p className="mt-3 text-4xl font-bold text-slate-950">{metric.value}</p>
            <p className="mt-3 text-sm leading-6 text-slate-600">{metric.note}</p>
          </Card>
        ))}
      </section>
      <p className="mt-8 max-w-3xl text-xs leading-5 text-slate-500">
        Integrations roadmap: Greenhouse, Lever, Workday, Ashby, Bullhorn. TrustPath remains an overlay—your ATS continues to own
        disposition, compliance, and authoritative candidate records.
      </p>
    </AppShell>
  );
}
