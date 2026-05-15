type BadgeProps = {
  children: React.ReactNode;
  tone?: "green" | "amber" | "blue" | "slate";
};

const toneClassName = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  blue: "border-blue-200 bg-blue-50 text-blue-800",
  slate: "border-slate-200 bg-slate-50 text-slate-700"
};

export function Badge({ children, tone = "slate" }: BadgeProps) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-[0.08em] ${toneClassName[tone]}`}>
      {children}
    </span>
  );
}
