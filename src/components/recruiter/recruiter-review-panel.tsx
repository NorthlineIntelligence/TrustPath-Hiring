"use client";

import { useId, useRef, useState } from "react";
import type {
  FitStatus,
  HumanReview,
  HumanReviewRecordedEvent,
  OverrideReason,
  RecruiterAction,
  RecruiterDecision,
  TrustStatus
} from "@/types/domain";
import { formatRecruiterDateTime } from "@/lib/format/datetime";
import {
  OVERRIDE_REASON_LABELS,
  RECRUITER_DECISION_OPTIONS,
  buildHumanReviewAuditEvent,
  buildHumanReviewRecord,
  recruiterReviewOutcomePill
} from "@/lib/recruiter/recruiter-review-config";
import {
  FIT_STATUS_LABEL,
  RECRUITER_ACTION_LABEL,
  TRUST_STATUS_LABEL
} from "@/lib/recruiter/triage-status";

export type RecruiterReviewPanelProps = {
  applicationKey: string;
  candidateId: string;
  candidateName: string;
  trustStatus: TrustStatus;
  fitStatus: FitStatus;
  recruiterAction: RecruiterAction;
  actingRecruiter: { id: string; name: string };
  initialHumanReview?: HumanReview;
  initialAuditEvents?: HumanReviewRecordedEvent[];
};

export function RecruiterReviewPanel({
  applicationKey,
  candidateId,
  candidateName,
  trustStatus,
  fitStatus,
  recruiterAction,
  actingRecruiter,
  initialHumanReview,
  initialAuditEvents = []
}: RecruiterReviewPanelProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const logRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const logTitleId = useId();

  const [humanReview, setHumanReview] = useState<HumanReview | undefined>(initialHumanReview);
  const [auditEvents, setAuditEvents] = useState<HumanReviewRecordedEvent[]>(initialAuditEvents);

  const [decision, setDecision] = useState<RecruiterDecision | null>(null);
  const [notes, setNotes] = useState("");
  const [overrideReason, setOverrideReason] = useState<OverrideReason | "">("");
  const [overrideOtherText, setOverrideOtherText] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  const resetForm = () => {
    setDecision(null);
    setNotes("");
    setOverrideReason("");
    setOverrideOtherText("");
    setFormError(null);
  };

  const closeReviewModal = () => {
    dialogRef.current?.close();
    resetForm();
  };

  const openReviewModal = () => {
    resetForm();
    if (humanReview) {
      setDecision(humanReview.recruiterDecision);
      setNotes(humanReview.recruiterNotes ?? "");
      if (humanReview.recruiterDecision === "override") {
        setOverrideReason(humanReview.overrideReason ?? "");
        setOverrideOtherText(humanReview.overrideReasonText ?? "");
      }
    }
    dialogRef.current?.showModal();
  };

  const outcome = recruiterReviewOutcomePill(humanReview);

  const pillToneClass =
    outcome.tone === "pending"
      ? "border-slate-200 bg-slate-50 text-slate-700 ring-slate-100"
      : outcome.tone === "override"
        ? "border-violet-200 bg-violet-50 text-violet-950 ring-violet-100"
        : "border-emerald-200 bg-emerald-50 text-emerald-950 ring-emerald-100";

  function submitReview() {
    setFormError(null);
    if (!decision) {
      setFormError("Choose the recruiting decision that matches your next step.");
      return;
    }
    if (decision === "override") {
      if (!overrideReason) {
        setFormError("Select an override reason.");
        return;
      }
      if (overrideReason === "other" && overrideOtherText.trim().length < 3) {
        setFormError("Add a brief explanation when “Other” is selected.");
        return;
      }
    }

    const record = buildHumanReviewRecord({
      decision,
      recruiterId: actingRecruiter.id,
      recruiterName: actingRecruiter.name,
      notes,
      overrideReason: decision === "override" ? (overrideReason as OverrideReason) : undefined,
      overrideReasonText: decision === "override" ? overrideOtherText : undefined
    });

    const audit = buildHumanReviewAuditEvent({
      candidateId,
      recruiterId: actingRecruiter.id,
      reviewedAt: record.reviewedAt,
      trustStatusAtReview: trustStatus,
      fitStatusAtReview: fitStatus,
      suggestedActionAtReview: recruiterAction,
      recruiterDecision: decision,
      overrideReason: decision === "override" ? (overrideReason as OverrideReason) : undefined,
      overrideReasonText:
        decision === "override" && overrideReason === "other"
          ? overrideOtherText.trim() || undefined
          : undefined,
      recruiterNotes: record.recruiterNotes
    });

    setHumanReview(record);
    setAuditEvents((previous) => [...previous, audit]);
    dialogRef.current?.close();
    resetForm();
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.05em] ring-1 ${pillToneClass}`}
        >
          {outcome.pillText}
        </span>

        {!humanReview ? (
          <>
            <span className="text-xs font-semibold text-slate-600">Recruiter Review: Pending</span>
            <button
              type="button"
              onClick={openReviewModal}
              className="inline-flex items-center rounded-full border border-[#34b0b4] bg-[#edf9fa] px-4 py-2 text-xs font-bold text-[#173464] shadow-sm transition hover:bg-[#dff6f7]"
            >
              Review Signals
            </button>
          </>
        ) : (
          <>
            <span className="text-xs font-semibold text-emerald-900">Review Recorded</span>
            <p className="text-xs text-slate-600">
              Reviewed by <span className="font-semibold text-slate-800">{humanReview.recruiterName}</span>
              {" · "}
              <span className="tabular-nums">{formatRecruiterDateTime(humanReview.reviewedAt)}</span>
            </p>
            <button
              type="button"
              onClick={() => logRef.current?.showModal()}
              className="text-xs font-semibold text-[#2557a7] underline decoration-[#2557a7]/35 underline-offset-2 hover:text-[#173464]"
            >
              View Review Log
            </button>
            <button
              type="button"
              onClick={openReviewModal}
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-[#c7d2fe]"
            >
              Update record
            </button>
          </>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="w-[min(100vw-1.5rem,26rem)] rounded-2xl border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/35 [&::backdrop]:backdrop-blur-[1px]"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeReviewModal();
          }
        }}
      >
        <div className="max-h-[min(92vh,36rem)] overflow-y-auto px-5 pb-5 pt-5">
          <p id={titleId} className="text-lg font-bold text-slate-950">
            Recruiter Review
          </p>
          <p className="mt-2 text-sm leading-snug text-slate-600">
            Confirm that you reviewed evidence readiness, capability alignment, and suggested next-step signals. Final recruiting
            decisions remain recruiter-owned.
          </p>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/90 px-3 py-3 text-xs leading-5 text-slate-700">
            <p>
              <span className="font-semibold text-slate-900">Evidence readiness:</span> {TRUST_STATUS_LABEL[trustStatus]}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-slate-900">Capability alignment:</span> {FIT_STATUS_LABEL[fitStatus]}
            </p>
            <p className="mt-1">
              <span className="font-semibold text-slate-900">Suggested next step:</span> {RECRUITER_ACTION_LABEL[recruiterAction]}
            </p>
          </div>

          <p className="mt-3 text-[11px] leading-4 text-slate-500">
            Signals support recruiter review and prioritization. They do not make hiring decisions.
          </p>

          <fieldset className="mt-4 space-y-2">
            <legend className="sr-only">Recruiter decision</legend>
            {RECRUITER_DECISION_OPTIONS.map((option) => (
              <label
                key={option.decision}
                className="flex cursor-pointer items-start gap-2 rounded-lg border border-transparent px-1 py-1.5 hover:bg-slate-50"
              >
                <input
                  type="radio"
                  name={`recruiter-decision-${applicationKey}`}
                  value={option.decision}
                  checked={decision === option.decision}
                  onChange={() => setDecision(option.decision)}
                  className="mt-1 accent-[#34b0b4]"
                />
                <span className="text-sm font-medium text-slate-900">{option.label}</span>
              </label>
            ))}
          </fieldset>

          {decision === "override" ? (
            <div className="mt-4 space-y-2">
              <label htmlFor={`override-${applicationKey}`} className="block text-xs font-semibold text-slate-700">
                Override reason
              </label>
              <select
                id={`override-${applicationKey}`}
                value={overrideReason}
                onChange={(event) => setOverrideReason(event.target.value as OverrideReason | "")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-[#34b0b4] focus:ring-2"
              >
                <option value="">Select a reason…</option>
                {(Object.keys(OVERRIDE_REASON_LABELS) as OverrideReason[]).map((key) => (
                  <option key={key} value={key}>
                    {OVERRIDE_REASON_LABELS[key]}
                  </option>
                ))}
              </select>
              {overrideReason === "other" ? (
                <textarea
                  value={overrideOtherText}
                  onChange={(event) => setOverrideOtherText(event.target.value)}
                  rows={2}
                  placeholder="Briefly explain…"
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none ring-[#34b0b4] focus:ring-2"
                />
              ) : null}
            </div>
          ) : null}

          <label htmlFor={`notes-${applicationKey}`} className="mt-4 block text-xs font-semibold text-slate-700">
            Optional note
          </label>
          <textarea
            id={`notes-${applicationKey}`}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            placeholder="Add a brief note about your review or next step."
            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none ring-[#34b0b4] focus:bg-white focus:ring-2"
          />

          {formError ? (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-950">
              {formError}
            </p>
          ) : null}

          <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeReviewModal}
              className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitReview}
              className="rounded-full border border-[#34b0b4] bg-[#34b0b4] px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-[#2a9ea2]"
            >
              Record Human Review
            </button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={logRef}
        className="w-[min(100vw-1.5rem,28rem)] rounded-2xl border border-slate-200 bg-white p-0 shadow-xl backdrop:bg-slate-950/35"
        aria-labelledby={logTitleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            logRef.current?.close();
          }
        }}
      >
        <div className="max-h-[min(85vh,32rem)] overflow-y-auto px-5 py-5">
          <p id={logTitleId} className="text-base font-bold text-slate-950">
            Review log — {candidateName}
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Accountability entries for recruiter-reviewed signals on this application.
          </p>
          <ul className="mt-4 space-y-4">
            {auditEvents.length === 0 ? (
              <li className="text-sm text-slate-600">No recorded reviews yet.</li>
            ) : (
              [...auditEvents].reverse().map((event, index) => (
                <li
                  key={`${event.reviewedAt}-${index}`}
                  className="rounded-xl border border-slate-100 bg-slate-50/80 px-3 py-3 text-xs leading-5 text-slate-700"
                >
                  <p className="font-semibold text-slate-900">{formatRecruiterDateTime(event.reviewedAt)}</p>
                  <p className="mt-1">
                    Decision:{" "}
                    <span className="font-medium">
                      {event.recruiterDecision === "clarify"
                        ? "Request clarification"
                        : event.recruiterDecision.charAt(0).toUpperCase() + event.recruiterDecision.slice(1)}
                    </span>
                  </p>
                  <p className="mt-1">
                    Signals at review — Evidence readiness: {TRUST_STATUS_LABEL[event.trustStatusAtReview]}, Capability:{" "}
                    {FIT_STATUS_LABEL[event.fitStatusAtReview]}, Next step:{" "}
                    {RECRUITER_ACTION_LABEL[event.suggestedActionAtReview]}
                  </p>
                  {event.overrideReason ? (
                    <p className="mt-1">
                      Override reason: {OVERRIDE_REASON_LABELS[event.overrideReason]}
                      {event.overrideReason === "other" && event.overrideReasonText ? (
                        <span className="block text-slate-600">&quot;{event.overrideReasonText}&quot;</span>
                      ) : null}
                    </p>
                  ) : null}
                  {event.recruiterNotes ? <p className="mt-2 text-slate-600">&quot;{event.recruiterNotes}&quot;</p> : null}
                </li>
              ))
            )}
          </ul>
          <button
            type="button"
            onClick={() => logRef.current?.close()}
            className="mt-5 w-full rounded-full border border-slate-200 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </dialog>
    </>
  );
}
