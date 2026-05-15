"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CandidateReviewRow, OpenPosition } from "@/types/domain";
import { Card } from "@/components/ui/card";
import { HowSignalsWorkButton, SignalsWorkPanel } from "@/components/recruiter/signals-work-panel";
import {
  FitStatusBadge,
  ProfileOpenBadge,
  RecruiterActionBadge,
  TrustStatusBadge
} from "@/components/recruiter/triage-signal-badges";
import { formatRecruiterDateTime } from "@/lib/format/datetime";

const ALL_OPEN_POSITIONS_ID = "__all_open_positions__";

function strongMatchCount(candidates: CandidateReviewRow[]): number {
  return candidates.filter((candidate) => candidate.fitStatus === "strong").length;
}

function needsEvidenceAttentionCount(candidates: CandidateReviewRow[]): number {
  return candidates.filter((candidate) => candidate.trustStatus !== "trusted").length;
}

function activeEngagementCount(candidates: CandidateReviewRow[]): number {
  return candidates.filter(
    (candidate) => candidate.recruiterAction === "outreach" || candidate.recruiterAction === "review"
  ).length;
}

function SummaryChip({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-baseline gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 shadow-[0_1px_0_rgba(23,52,100,0.03)]">
      <span className="text-lg font-bold tabular-nums text-slate-950">{value}</span>
      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-slate-500">{label}</span>
    </div>
  );
}

export function AtsReviewWorkspace({
  positions,
  candidates
}: {
  positions: OpenPosition[];
  candidates: CandidateReviewRow[];
}) {
  const [query, setQuery] = useState("");
  const [candidateQuery, setCandidateQuery] = useState("");
  const [selectedPositionId, setSelectedPositionId] = useState(positions[0]?.id ?? ALL_OPEN_POSITIONS_ID);
  const [signalsHelpOpen, setSignalsHelpOpen] = useState(false);

  const effectiveSelectionId = useMemo(() => {
    if (selectedPositionId === ALL_OPEN_POSITIONS_ID) return ALL_OPEN_POSITIONS_ID;
    if (positions.some((position) => position.id === selectedPositionId)) return selectedPositionId;
    return positions[0]?.id ?? ALL_OPEN_POSITIONS_ID;
  }, [positions, selectedPositionId]);

  const isAggregateView = effectiveSelectionId === ALL_OPEN_POSITIONS_ID;

  const filteredPositions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return positions;
    }

    return positions.filter((position) =>
      [position.title, position.department, position.location, position.requisitionId]
        .join(" ")
        .toLowerCase()
        .includes(normalizedQuery)
    );
  }, [positions, query]);

  const selectedPosition = isAggregateView ? undefined : positions.find((position) => position.id === effectiveSelectionId);
  const selectedCandidates = useMemo(() => {
    if (isAggregateView) return candidates;
    const jobId = selectedPosition?.id;
    return jobId ? candidates.filter((candidate) => candidate.jobId === jobId) : [];
  }, [candidates, isAggregateView, selectedPosition?.id]);

  const visibleCandidates = useMemo(() => {
    const normalizedQuery = candidateQuery.trim().toLowerCase();

    return selectedCandidates.filter((candidate) => {
      const postingMeta = positions.find((position) => position.id === candidate.jobId);

      const fields = [
        candidate.candidateName,
        candidate.roleSummary,
        candidate.headline,
        candidate.location,
        ...(isAggregateView ? [postingMeta?.title ?? "", postingMeta?.requisitionId ?? ""] : [])
      ].join(" ");

      if (!normalizedQuery) return true;

      return fields.toLowerCase().includes(normalizedQuery);
    });
  }, [candidateQuery, selectedCandidates, positions, isAggregateView]);

  const total = selectedCandidates.length;
  const strongMatches = strongMatchCount(selectedCandidates);
  const evidenceAttention = needsEvidenceAttentionCount(selectedCandidates);
  const activeEngagement = activeEngagementCount(selectedCandidates);

  const connectedAts = positions[0]?.atsProvider ?? "ATS";

  const rollupLatestSyncLabel = useMemo(() => {
    if (positions.length === 0) {
      return "Not available";
    }
    const newest = positions.reduce<Date | null>((accumulator, position) => {
      const parsed = new Date(position.lastSyncedAt);
      return !accumulator || parsed > accumulator ? parsed : accumulator;
    }, null);
    return newest ? formatRecruiterDateTime(newest) : "Not available";
  }, [positions]);

  return (
    <div className="grid min-h-[720px] gap-6 lg:grid-cols-[280px_1fr]">
      <aside className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_50px_rgba(23,52,100,0.06)]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-slate-500">Connected ATS</p>
          <h2 className="mt-1 text-xl font-bold text-slate-950">{connectedAts}</h2>
        </div>

        <label className="mt-5 block text-xs font-semibold text-slate-950" htmlFor="position-search">
          Search positions
        </label>
        <input
          id="position-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Role, team, req ID"
          className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-950 outline-none ring-[#34b0b4] transition focus:ring-2"
        />

        <div className="mt-4 space-y-2">
          <div
            className={`rounded-xl border p-3 transition ${
              isAggregateView ? "border-[#34b0b4] bg-[#edf9fa]" : "border-slate-200 bg-white hover:border-slate-300"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setSelectedPositionId(ALL_OPEN_POSITIONS_ID);
                setCandidateQuery("");
              }}
              className="w-full text-left"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">All postings</p>
              <p className="mt-1 text-sm font-semibold text-slate-950">Rollup inbox</p>
              <p className="mt-1 text-[11px] text-slate-500">
                {positions.length} postings · {candidates.length} rows
              </p>
            </button>
          </div>

          {filteredPositions.map((position) => {
            const isSelected = !isAggregateView && position.id === effectiveSelectionId;
            const roleCandidates = candidates.filter((candidate) => candidate.jobId === position.id);

            return (
              <div
                key={position.id}
                className={`rounded-xl border p-3 transition ${
                  isSelected ? "border-[#34b0b4] bg-[#edf9fa]" : "border-slate-200 bg-white hover:border-slate-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPositionId(position.id);
                    setCandidateQuery("");
                  }}
                  className="w-full text-left"
                >
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500">{position.requisitionId}</p>
                  <p className="mt-1 text-sm font-semibold leading-snug text-slate-950">{position.title}</p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {position.department} · {roleCandidates.length} in triage
                  </p>
                </button>
                <Link
                  href={`/recruiter/positions/${position.id}`}
                  className="mt-2 inline-flex text-[11px] font-semibold text-[#2557a7] hover:text-[#173464]"
                >
                  Role details
                </Link>
              </div>
            );
          })}
        </div>
      </aside>

      <section className="space-y-4">
        <Card className="border-slate-200/90 p-5 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-slate-500">
                {isAggregateView ? "Rollup inbox" : "Open role"}
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 lg:text-[1.65rem]">
                {isAggregateView ? "All open positions" : selectedPosition?.title}
              </h1>
              <p className="mt-2 text-sm font-medium text-slate-600">
                {total} candidates · {strongMatches} strong scope alignment · {evidenceAttention} clarification-ready evidence lanes
              </p>
            </div>
            <div className="text-xs font-medium text-slate-500 lg:text-right">
              {isAggregateView ? (
                <span>Newest sync {rollupLatestSyncLabel}</span>
              ) : (
                <span>Last sync {selectedPosition ? formatRecruiterDateTime(selectedPosition.lastSyncedAt) : "—"}</span>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <SummaryChip label="Candidates" value={total} />
            <SummaryChip label="Strong alignment" value={strongMatches} />
            <SummaryChip label="Clarification lanes" value={evidenceAttention} />
            <SummaryChip label="Active Outreach" value={activeEngagement} />
          </div>
        </Card>

        <Card className="border-slate-200/90 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
            <h2 className="text-lg font-bold text-slate-950">Candidates</h2>
            <HowSignalsWorkButton expanded={signalsHelpOpen} onClick={() => setSignalsHelpOpen(true)} />
          </div>

          <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-3 sm:flex-row sm:items-center">
            <input
              value={candidateQuery}
              onChange={(event) => setCandidateQuery(event.target.value)}
              placeholder="Search name, summary, location"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-950 outline-none ring-[#34b0b4] transition focus:ring-2 sm:max-w-sm"
              aria-label="Search candidates"
            />
          </div>

          {/** Header lives inside the scroll region so column widths match rows when a vertical scrollbar is present. */}
            <div className="max-h-[min(70vh,640px)] overflow-y-auto [scrollbar-gutter:stable]">
            <div className="sticky top-0 z-10 hidden grid-cols-[minmax(160px,1.3fr)_minmax(112px,0.95fr)_minmax(8.25rem,1fr)_minmax(8.25rem,1fr)_minmax(8.25rem,1fr)_minmax(8.25rem,1fr)] items-center gap-3 border-b border-slate-200 bg-slate-50/95 px-4 py-3 backdrop-blur-sm md:grid">
              <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-600">Candidate</span>
              <span className="text-center text-xs font-bold uppercase tracking-[0.06em] text-slate-600">Freshness</span>
              <div className="flex w-full justify-center">
                <span className="max-w-[7.25rem] text-center text-xs font-bold uppercase leading-snug tracking-[0.06em] text-slate-600 whitespace-normal [text-wrap:balance]">
                  Signal Confidence
                </span>
              </div>
              <div className="flex w-full justify-center">
                <span className="max-w-[7.25rem] text-center text-xs font-bold uppercase leading-snug tracking-[0.06em] text-slate-600 whitespace-normal [text-wrap:balance]">
                  Capability
                </span>
              </div>
              <div className="flex w-full justify-center">
                <span className="max-w-[7.25rem] text-center text-xs font-bold uppercase leading-snug tracking-[0.06em] text-slate-600 whitespace-normal [text-wrap:balance]">
                  Next step
                </span>
              </div>
              <div className="flex w-full justify-center">
                <span className="max-w-[7.25rem] text-center text-xs font-bold uppercase leading-snug tracking-[0.06em] text-slate-600 whitespace-normal [text-wrap:balance]">
                  Profile
                </span>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
            {visibleCandidates.map((candidate) => {
              const postingForRow = positions.find((position) => position.id === candidate.jobId);

              return (
                <article
                  key={candidate.id}
                  className="grid grid-cols-1 gap-3 px-4 py-3 md:grid-cols-[minmax(160px,1.3fr)_minmax(112px,0.95fr)_minmax(8.25rem,1fr)_minmax(8.25rem,1fr)_minmax(8.25rem,1fr)_minmax(8.25rem,1fr)] md:items-center md:gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-tight text-slate-950">{candidate.candidateName}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs leading-snug text-slate-600" title={candidate.roleSummary}>
                      {candidate.roleSummary}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">{candidate.location}</p>
                    {isAggregateView && postingForRow ? (
                      <p className="mt-1 text-[10px] font-medium text-slate-500">
                        {postingForRow.requisitionId} · {postingForRow.title}
                      </p>
                    ) : null}
                    <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-slate-600">
                      <span className="font-semibold text-slate-700">Why surfaced:</span> {candidate.surfacingBullets[0]}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 md:w-full md:justify-center md:text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-400 md:hidden">Freshness</span>
                    <p
                      className="max-w-none text-[11px] leading-snug text-slate-600 md:line-clamp-3 md:min-h-[2.75rem] md:w-full md:text-center"
                      title={candidate.signalFreshnessLine}
                    >
                      {candidate.signalFreshnessLine}
                    </p>
                  </div>

                  <div className="flex flex-col gap-1 md:w-full md:items-center">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-400 md:hidden">
                      Signal confidence
                    </span>
                    <TrustStatusBadge status={candidate.trustStatus} layout="table" />
                  </div>

                  <div className="flex flex-col gap-1 md:w-full md:items-center">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-400 md:hidden">Capability</span>
                    <FitStatusBadge status={candidate.fitStatus} layout="table" />
                  </div>

                  <div className="flex flex-col gap-1 md:w-full md:items-center">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-400 md:hidden">Next step</span>
                    <RecruiterActionBadge action={candidate.recruiterAction} candidateId={candidate.candidateId} layout="table" />
                  </div>

                  <div className="flex flex-col gap-1 md:w-full md:items-center">
                    <span className="text-xs font-bold uppercase tracking-[0.06em] text-slate-400 md:hidden">
                      Profile
                    </span>
                    <ProfileOpenBadge candidateId={candidate.candidateId} layout="table" />
                  </div>
                </article>
              );
            })}
            {visibleCandidates.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-slate-600">No candidates match this search.</div>
            )}
            </div>
          </div>
        </Card>
      </section>

      <SignalsWorkPanel open={signalsHelpOpen} onClose={() => setSignalsHelpOpen(false)} />
    </div>
  );
}
