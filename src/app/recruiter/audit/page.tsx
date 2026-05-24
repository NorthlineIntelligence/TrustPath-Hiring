import {AppShell} from "@/components/layout/app-shell";
import {AuditPanel} from "@/components/trust/audit-panel";


export default function AuditPage() {

    return (
        <AppShell>
            <div>
                <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Audit & explainability</p>
                <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Defensible workflow history</h1>
                <p className="mt-3 max-w-3xl text-slate-600">
                    AI-generated outputs, edits, score refreshes, source systems, and human review context are logged
                    for
                    explainability.
                </p>
            </div>
            <section className="mt-8">
                <AuditPanel/>
            </section>
        </AppShell>
    );
}
