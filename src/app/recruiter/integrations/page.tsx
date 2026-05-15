import { AppShell } from "@/components/layout/app-shell";
import { IntegrationCard } from "@/components/trust/integration-card";
import { integrationAdapters } from "@/lib/integrations/adapters";

export default function IntegrationSettingsPage() {
  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Integration settings</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">ATS-agnostic middleware layer</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Mock adapters show how TrustPath will normalize jobs, candidates, events, communications, scheduling, and
          ethical verification signals.
        </p>
      </div>
      <section className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {integrationAdapters.map((adapter) => (
          <IntegrationCard key={adapter.id} adapter={adapter} />
        ))}
      </section>
    </AppShell>
  );
}
