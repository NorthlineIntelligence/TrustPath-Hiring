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

export function TrustRadarChart({
  title,
  dimensions,
  compact = false
}: {
  title: string;
  dimensions: AlignmentDimension[];
  compact?: boolean;
}) {
  const center = 120;
  const radius = 78;
  const points = dimensions
    .map((dimension, index) => polarToCartesian(index, dimensions.length, dimension.value, radius, center))
    .map((point) => `${point.x},${point.y}`)
    .join(" ");

  const chartLabel = title.trim() ? `${title} radar chart` : "Alignment radar chart";

  if (compact) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3">
        {title.trim().length > 0 && (
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-slate-500">{title}</p>
        )}
        <svg
          viewBox="0 0 240 240"
          role="img"
          aria-label={chartLabel}
          className="mx-auto mt-2 h-[180px] w-full max-w-[220px]"
        >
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
          {dimensions.map((dimension, index) => {
            const point = polarToCartesian(index, dimensions.length, 100, radius, center);
            return <line key={dimension.label} x1={center} y1={center} x2={point.x} y2={point.y} stroke="#cdd8df" />;
          })}
          <polygon points={points} fill="#34b0b433" stroke="#34b0b4" strokeWidth="3" />
          {dimensions.map((dimension, index) => {
            const point = polarToCartesian(index, dimensions.length, 100, 102, center);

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
        <ul className="mt-3 space-y-1.5 text-[11px] leading-4 text-slate-600">
          {dimensions.map((dimension) => (
            <li key={dimension.label} className="flex justify-between gap-2">
              <span className="font-semibold text-slate-800">
                {getDimensionAbbreviation(dimension.label)} — {dimension.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <Card>
      {title.trim().length > 0 && <h3 className="text-xl font-bold text-slate-950">{title}</h3>}
      <div className={`grid gap-6 ${title.trim().length > 0 ? "mt-6" : ""} lg:grid-cols-[280px_1fr]`}>
        <svg viewBox="0 0 240 240" role="img" aria-label={chartLabel} className="h-64 w-full">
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
          {dimensions.map((dimension, index) => {
            const point = polarToCartesian(index, dimensions.length, 100, radius, center);
            return <line key={dimension.label} x1={center} y1={center} x2={point.x} y2={point.y} stroke="#cdd8df" />;
          })}
          <polygon points={points} fill="#34b0b433" stroke="#34b0b4" strokeWidth="3" />
          {dimensions.map((dimension, index) => {
            const point = polarToCartesian(index, dimensions.length, 100, 102, center);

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
          {dimensions.map((dimension) => (
            <div key={dimension.label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold text-slate-900">
                  {getDimensionAbbreviation(dimension.label)} - {dimension.label}
                </p>
                <span className="text-sm font-bold text-slate-700">{dimension.value}</span>
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-600">{dimension.explanation}</p>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
