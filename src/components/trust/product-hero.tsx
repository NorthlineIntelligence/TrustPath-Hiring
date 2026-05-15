import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

export function ProductHero() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
      <section className="rounded-[2rem] bg-slate-950 p-8 text-white shadow-[0_24px_80px_rgba(23,52,100,0.22)] md:p-12">
        <Badge tone="blue">Trust Infrastructure for Hiring</Badge>
        <p className="brand-wordmark mt-8 text-2xl text-white md:text-3xl">
          <span className="brand-wordmark-northline">Northline</span>
          <span className="brand-wordmark-intelligence text-[#cdd8df]">Intelligence</span>
        </p>
        <h1 className="mt-6 max-w-4xl text-5xl font-extrabold tracking-tight md:text-7xl">
          Transparent hiring intelligence for recruiter prioritization and clarification.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[#cdd8df]">
          Northline Intelligence powers TrustPath to help recruiting teams interpret signals, route clarification-first workflows,
          and keep hiring decisions human-owned—without turning prioritization into a black-box verdict.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/recruiter" className="rounded-full bg-[#34b0b4] px-6 py-3 text-sm font-bold text-white">
            Open recruiter workspace
          </Link>
          <Link
            href="/recruiter/process-health"
            className="rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white"
          >
            Process health
          </Link>
        </div>
      </section>
      <Card className="bg-white">
        <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Core commitments</p>
        <div className="mt-5 space-y-4 text-sm leading-6 text-slate-700">
          <p>Never auto-reject candidates or make final hiring decisions.</p>
          <p>Never infer protected characteristics or penalize AI-assisted job search behavior.</p>
          <p>Recommend clarification when evidence is incomplete and a candidate may still be qualified.</p>
          <p>Show confidence, freshness, source systems, and plain-English explanations for every signal.</p>
        </div>
      </Card>
    </div>
  );
}
