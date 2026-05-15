import { AppShell } from "@/components/layout/app-shell";
import { OutreachComposer } from "@/components/trust/outreach-composer";
import { clarificationRequests, outreachMessages } from "@/data/mock-data";
import type { OutreachMessage } from "@/types/domain";

function outreachMessageForCandidate(candidateId: string | undefined): OutreachMessage {
  if (!candidateId) {
    return outreachMessages[0];
  }
  const request = clarificationRequests.find((entry) => entry.candidateId === candidateId);
  const linked = request
    ? outreachMessages.find((msg) => msg.clarificationRequestId === request.id)
    : undefined;
  return linked ?? outreachMessages[0];
}

export default async function RecruiterOutreachPage({
  searchParams
}: {
  searchParams: Promise<{ candidate?: string }>;
}) {
  const { candidate } = await searchParams;
  const message = outreachMessageForCandidate(candidate);
  const tailoredRequest = candidate ? clarificationRequests.find((r) => r.candidateId === candidate) : undefined;
  const hasTailoredOutreach =
    !!tailoredRequest &&
    outreachMessages.some((msg) => msg.clarificationRequestId === tailoredRequest.id);
  const showGenericDraftNote = Boolean(candidate) && !hasTailoredOutreach;

  return (
    <AppShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-blue-700">Recruiter outreach assistant</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-950">Editable AI-assisted clarification draft</h1>
        <p className="mt-3 max-w-3xl text-slate-600">
          Recruiters remain accountable for the final message. Candidate-facing automation disclosure is included by default.
        </p>
        {showGenericDraftNote ? (
          <p className="mt-3 max-w-3xl text-sm text-slate-500">
            No outreach draft is linked to this candidate in mock data yet—showing the default template you can tailor before
            sending.
          </p>
        ) : null}
      </div>
      <section className="mt-8">
        <OutreachComposer message={message} />
      </section>
    </AppShell>
  );
}
