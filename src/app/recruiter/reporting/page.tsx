import { AppShell } from "@/components/layout/app-shell";

export default function RecruiterReportingPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Reporting</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Recruiting operations reports</h1>
        <p className="mt-3 max-w-2xl text-slate-600">
          Export-ready views, funnel transparency, and signal adoption metrics will live here. We&apos;re prioritizing the core
          recruiter workflow first—check back soon.
        </p>
      </div>
    </AppShell>
  );
}
