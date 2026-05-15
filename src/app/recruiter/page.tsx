import { AppShell } from "@/components/layout/app-shell";
import { AtsReviewWorkspace } from "@/components/recruiter/ats-review-workspace";
import { candidateReviewRows, openPositions } from "@/data/mock-data";

export default function RecruiterDashboardPage() {
  return (
    <AppShell>
      <div className="mb-8">
        <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Transparent hiring intelligence</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Recruiter prioritization workspace</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          ATS-connected overlay: evidence readiness, capability alignment, and clarification-first routing bands. TrustPath augments
          prioritization—transparent signals, explicit uncertainty, and recruiter override at every step—not automated hiring.
        </p>
        </div>
      </div>
      <AtsReviewWorkspace positions={openPositions} candidates={candidateReviewRows} />
    </AppShell>
  );
}
