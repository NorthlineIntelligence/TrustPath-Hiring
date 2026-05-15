import { AppShell } from "@/components/layout/app-shell";
import { TrustRadarChart } from "@/components/charts/trust-radar-chart";
import { Card } from "@/components/ui/card";
import { resumeAlignmentProfile } from "@/data/mock-data";

export default function ResumeAlignmentPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Resume-to-role alignment</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">
          Honest application readiness for {resumeAlignmentProfile.roleTitle}
        </h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Suggestions must be candidate-approved and must not invent experience, ownership, employers, credentials, or
          metrics.
        </p>
      </div>
      <section className="mt-8">
        <TrustRadarChart title="Candidate Fit Radar" dimensions={resumeAlignmentProfile.workEnvironmentAlignment} />
      </section>
      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-bold text-slate-950">Match strengths</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {resumeAlignmentProfile.strengths.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="text-2xl font-bold text-slate-950">Missing context</h2>
          <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {resumeAlignmentProfile.missingContext.map((item) => (
              <li key={item}>- {item}</li>
            ))}
          </ul>
        </Card>
      </section>
      <section className="mt-8 grid gap-6">
        <Card>
          <h2 className="text-2xl font-bold text-slate-950">Resume tailoring suggestions</h2>
          <div className="mt-5 grid gap-4">
            {resumeAlignmentProfile.suggestions.map((suggestion) => (
              <div key={suggestion.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <h3 className="font-bold text-slate-950">{suggestion.title}</h3>
                {suggestion.currentText && <p className="mt-3 text-sm text-slate-500">Current: {suggestion.currentText}</p>}
                <p className="mt-3 text-sm leading-6 text-slate-700">Suggested: {suggestion.suggestedText}</p>
                <p className="mt-3 text-sm leading-6 text-slate-600">Why: {suggestion.rationale}</p>
                <button className="mt-4 rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700">
                  Approve or edit first
                </button>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="text-2xl font-bold text-slate-950">AI writing transparency review</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {Object.entries(resumeAlignmentProfile.writingTransparency).map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm font-bold capitalize text-slate-950">{label.replace(/([A-Z])/g, " $1")}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">{value}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>
    </AppShell>
  );
}
