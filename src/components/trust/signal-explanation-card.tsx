import type { ScoreSnapshot } from "@/types/domain";
import { Card } from "@/components/ui/card";

export function SignalExplanationCard({ snapshot }: { snapshot: ScoreSnapshot }) {
  return (
    <Card>
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Why this signal exists</p>
        <h3 className="mt-2 text-xl font-bold text-slate-950">{snapshot.label}</h3>
        <p className="mt-3 text-sm leading-6 text-slate-600">{snapshot.explanation.summary}</p>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-3">
        <div>
          <h4 className="text-sm font-bold text-emerald-800">Positive signals</h4>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            {snapshot.explanation.positiveSignals.map((signal) => (
              <li key={signal.label}>
                <span className="font-semibold text-slate-900">{signal.label}:</span> {signal.explanation}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-amber-800">Risk factors</h4>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            {snapshot.explanation.riskFactors.length > 0 ? (
              snapshot.explanation.riskFactors.map((risk) => (
                <li key={risk.label}>
                  <span className="font-semibold text-slate-900">{risk.label}:</span> {risk.explanation}
                </li>
              ))
            ) : (
              <li>No major risk factors in available evidence.</li>
            )}
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold text-slate-800">Missing data</h4>
          <ul className="mt-3 space-y-3 text-sm text-slate-600">
            {snapshot.explanation.missingData.length > 0 ? (
              snapshot.explanation.missingData.map((item) => <li key={item}>{item}</li>)
            ) : (
              <li>Coverage is sufficient for human review.</li>
            )}
          </ul>
        </div>
      </div>
    </Card>
  );
}
