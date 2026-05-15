import type { AlignmentDimension } from "@/types/domain";
import { Card } from "@/components/ui/card";

function polarToCartesian(index: number, total: number, value: number, radius: number, center: number) {
  const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
  const scaledRadius = (value / 100) * radius;

  return {
    x: center + scaledRadius * Math.cos(angle),
    y: center + scaledRadius * Math.sin(angle)
  };
}

function buildPoints(dimensions: AlignmentDimension[], radius: number, center: number) {
  return dimensions
    .map((dimension, index) => polarToCartesian(index, dimensions.length, dimension.value, radius, center))
    .map((point) => `${point.x},${point.y}`)
    .join(" ");
}

function getDimensionAbbreviation(label: string) {
  const knownLabels: Record<string, string> = {
    "Direct Experience": "DE",
    "Capability Transferability": "CT",
    "Functional Depth": "FD",
    "Operational Scope Alignment": "OSA",
    "Work Environment Alignment": "WE",
    "Communication & Influence Alignment": "CIA",
    "Direct experience": "DE",
    "Transferable skills": "CT",
    "Skill depth": "FD",
    "Role complexity": "OSA",
    "Work environment alignment": "WE",
    "Communication requirements": "CIA",
    "Remote readiness": "RR",
    "Ambiguity tolerance": "AT",
    "Process orientation": "PO",
    "Pace preference": "PP",
    "Collaboration intensity": "CI"
  };

  return (
    knownLabels[label] ??
    label
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 3)
      .toUpperCase()
  );
}

export function AlignmentOverlayRadarChart({
  title,
  jobDimensions,
  candidateDimensions,
  candidateName
}: {
  title: string;
  jobDimensions: AlignmentDimension[];
  candidateDimensions: AlignmentDimension[];
  candidateName: string;
}) {
  const center = 120;
  const radius = 78;
  const candidateByLabel = new Map(candidateDimensions.map((dimension) => [dimension.label, dimension]));
  const alignedCandidateDimensions = jobDimensions.map(
    (dimension) => candidateByLabel.get(dimension.label) ?? { ...dimension, value: 0, explanation: "No evidence available." }
  );

  return (
    <Card>
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.08em] text-slate-500">Alignment overlay</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-950">{title}</h2>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-bold uppercase tracking-[0.08em] text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#173464]" />
            Job target
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#34b0b4]" />
            {candidateName}
          </span>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
        <svg viewBox="0 0 240 240" role="img" aria-label={`${title} radar overlay`} className="h-72 w-full">
          {[0.25, 0.5, 0.75, 1].map((scale) => (
            <circle
              key={scale}
              cx={center}
              cy={center}
              r={radius * scale}
              fill="none"
              stroke="#cdd8df"
              strokeWidth="1"
            />
          ))}
          {jobDimensions.map((dimension, index) => {
            const point = polarToCartesian(index, jobDimensions.length, 100, radius, center);
            return <line key={dimension.label} x1={center} y1={center} x2={point.x} y2={point.y} stroke="#cdd8df" />;
          })}
          <polygon points={buildPoints(jobDimensions, radius, center)} fill="#1734641f" stroke="#173464" strokeWidth="3" />
          <polygon
            points={buildPoints(alignedCandidateDimensions, radius, center)}
            fill="#34b0b433"
            stroke="#34b0b4"
            strokeWidth="3"
          />
          {jobDimensions.map((dimension, index) => {
            const point = polarToCartesian(index, jobDimensions.length, 100, 102, center);

            return (
              <text
                key={`${dimension.label}-label`}
                x={point.x}
                y={point.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-950 text-[11px] font-bold"
              >
                {getDimensionAbbreviation(dimension.label)}
              </text>
            );
          })}
        </svg>
        <div className="grid gap-3">
          {jobDimensions.map((dimension) => {
            const candidateDimension = candidateByLabel.get(dimension.label);
            const candidateValue = candidateDimension?.value ?? 0;

            return (
              <div key={dimension.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-slate-950">
                    {getDimensionAbbreviation(dimension.label)} - {dimension.label}
                  </p>
                  <p className="text-sm font-bold text-slate-700">
                    Job {dimension.value} · Candidate {candidateValue}
                  </p>
                </div>
                <p className="mt-2 text-sm leading-6 text-slate-600">{dimension.explanation}</p>
                {candidateDimension && (
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    <span className="font-bold">Candidate evidence:</span> {candidateDimension.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
