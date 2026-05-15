import type { IntegrationAdapter } from "@/types/domain";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function IntegrationCard({ adapter }: { adapter: IntegrationAdapter }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-500">{adapter.kind}</p>
          <h3 className="mt-2 text-xl font-bold text-slate-950">{adapter.provider}</h3>
        </div>
        <Badge tone={adapter.status === "Mocked" ? "blue" : "slate"}>{adapter.status}</Badge>
      </div>
      <ul className="mt-5 space-y-2 text-sm text-slate-600">
        {adapter.capabilities.map((capability) => (
          <li key={capability}>- {capability}</li>
        ))}
      </ul>
    </Card>
  );
}
