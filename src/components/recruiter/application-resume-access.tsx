"use client";

import { useEffect, useRef } from "react";
import type { ApplicationResumeAttachment } from "@/types/domain";
import { formatRecruiterDateTime } from "@/lib/format/datetime";

export function ApplicationResumeAccess({
  resume,
  candidateName,
  applicationKey
}: {
  resume: ApplicationResumeAttachment | null;
  candidateName: string;
  /** When this changes (e.g. another posting selected), any open dialog closes. */
  applicationKey: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    dialogRef.current?.close();
  }, [applicationKey]);

  if (!resume) {
    return (
      <button
        type="button"
        disabled
        className="inline-flex cursor-not-allowed items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-400"
      >
        Resume not synced
      </button>
    );
  }

  const open = () => {
    dialogRef.current?.showModal();
  };

  const close = () => {
    dialogRef.current?.close();
  };

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="inline-flex items-center rounded-full border border-[#173464]/25 bg-white px-4 py-2 text-sm font-bold text-[#173464] shadow-sm transition hover:border-[#34b0b4] hover:text-slate-950"
      >
        View ATS resume
      </button>

      <dialog
        ref={dialogRef}
        className="w-[min(100%-2rem,42rem)] max-h-[min(90vh,40rem)] rounded-[1.75rem] border border-slate-200 bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-950/40 [&::backdrop]:backdrop-blur-[2px]"
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            close();
          }
        }}
        aria-labelledby="resume-dialog-title"
      >
        <div className="flex max-h-[min(90vh,40rem)] flex-col">
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-6 py-4">
            <div className="min-w-0">
              <p id="resume-dialog-title" className="text-base font-bold text-slate-950">
                Synced resume — {candidateName}
              </p>
              <p className="mt-1 truncate text-xs text-slate-600" title={resume.fileName}>
                {resume.fileName}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {resume.provider} · Last sync{" "}
                {formatRecruiterDateTime(resume.lastSyncedFromAtsAt)}
              </p>
            </div>
            <button
              type="button"
              onClick={close}
              className="shrink-0 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
          <p className="shrink-0 border-b border-slate-50 px-6 py-2 text-[11px] leading-5 text-slate-500">
            Plaintext extract for recruiter review. With a live ATS link, open the authoritative file in your provider instead
            of storing it in TrustPath.
          </p>
          <div
            tabIndex={0}
            className="min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap px-6 py-4 font-mono text-[13px] leading-6 text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-[#34b0b4] focus-visible:ring-inset"
          >
            {resume.contentPlainText.trim()}
          </div>
        </div>
      </dialog>
    </>
  );
}
