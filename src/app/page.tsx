import { AppShell } from "@/components/layout/app-shell";
import { ProductHero } from "@/components/trust/product-hero";
import { Card } from "@/components/ui/card";

const platformPillars = [
  {
    title: "Recruiter workspace",
    copy:
      "ATS-overlay prioritization: evidence readiness, capability alignment, clarification-first routing, and recruiter accountability—without automated hiring decisions."
  },
  {
    title: "Transparent signals",
    copy: "Explainable bands, freshness cues, and override-friendly controls so teams can prioritize and clarify faster with defensible language."
  },
  {
    title: "Operations & audit",
    copy: "Process health views, audit trails, and reporting hooks (reporting UI coming soon) to support enterprise recruiting operations."
  }
];

export default function Home() {
  return (
    <AppShell>
      <ProductHero />
      <section className="mt-8 grid gap-6 md:grid-cols-3">
        {platformPillars.map((pillar) => (
          <Card key={pillar.title}>
            <h2 className="text-xl font-bold text-slate-950">{pillar.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{pillar.copy}</p>
          </Card>
        ))}
      </section>
    </AppShell>
  );
}
