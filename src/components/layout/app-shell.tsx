import Link from "next/link";
import type { Route } from "next";
import { Badge } from "@/components/ui/badge";

const navItems: { href: Route; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/recruiter", label: "Recruiter Portal" },
  { href: "/recruiter/clarification", label: "Clarification Queue" },
  { href: "/recruiter/reporting", label: "Reporting" },
  { href: "/recruiter/audit", label: "Audit" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#fcfcfe]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-4 md:flex-row md:items-center md:justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white shadow-sm">
              NI
            </div>
            <div>
              <p className="brand-wordmark text-lg text-slate-950">
                <span className="brand-wordmark-northline">Northline</span>
                <span className="brand-wordmark-intelligence">Intelligence</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-slate-500">TrustPath Hiring Platform</p>
            </div>
          </Link>
          <nav className="flex flex-wrap items-center gap-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
              >
                {item.label}
              </Link>
            ))}
            <Badge tone="blue">Decision support only</Badge>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
