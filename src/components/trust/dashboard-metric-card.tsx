import type { ScoreSnapshot } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function DashboardMetricCard({ snapshot }: { snapshot: ScoreSnapshot }) {
  const tone = snapshot.confidence === "High" ? "green" : snapshot.confidence === "Medium" ? "blue" : "amber";

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{snapshot.label}</p>
          <div className="mt-3 flex items-end gap-2">
            <span className="text-5xl font-bold tracking-tight text-slate-950">{snapshot.score}</span>
            <span className="pb-2 text-sm font-semibold text-slate-500">/ 100</span>
          </div>
        </div>
        <Badge tone={tone}>{snapshot.confidence}</Badge>
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-600">{snapshot.explanation.summary}</p>
      <div className="mt-5 grid gap-2 text-xs text-slate-500">
        <span>Freshness: {snapshot.signalFreshness}</span>
        <span>Review: {snapshot.reviewStatus}</span>
        <span>Sources: {snapshot.sourceSystems.join(", ") || "No sources available"}</span>
      </div>
    </Card>
  );
}
