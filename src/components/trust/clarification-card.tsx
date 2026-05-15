import type { ClarificationRequest } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function ClarificationCard({ request }: { request: ClarificationRequest }) {
  return (
    <Card id={`clarification-candidate-${request.candidateId}`} className="scroll-mt-24">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">{request.roleTitle}</p>
          <h3 className="mt-2 text-2xl font-bold text-slate-950">{request.candidateName}</h3>
        </div>
        <div className="flex gap-2">
          <Badge tone="blue">{request.confidence}</Badge>
          <Badge tone="amber">{request.status}</Badge>
        </div>
      </div>
      <p className="mt-5 text-sm leading-6 text-slate-600">{request.reason}</p>
      <div className="mt-5 rounded-2xl bg-blue-50 p-4 text-sm leading-6 text-blue-950">
        <span className="font-bold">Suggested action:</span> {request.suggestedAction}
      </div>
      <div className="mt-5">
        <h4 className="text-sm font-bold text-slate-900">Suggested questions</h4>
        <ul className="mt-3 space-y-2 text-sm text-slate-600">
          {request.suggestedQuestions.map((question) => (
            <li key={question}>- {question}</li>
          ))}
        </ul>
      </div>
      <p className="mt-5 text-xs font-semibold text-slate-500">Signal freshness: {request.signalFreshness}</p>
    </Card>
  );
}
