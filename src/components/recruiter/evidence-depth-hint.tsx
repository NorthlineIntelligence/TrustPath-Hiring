"use client";

import { createPortal } from "react-dom";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { EvidenceDepth } from "@/types/domain";
import {
  buildEvidenceTooltipText,
  EVIDENCE_DEPTH_LABEL
} from "@/lib/recruiter/evidence-depth";

export function EvidenceDepthHint({
  depth,
  explanation,
  mutedCaptionClass = "text-[#5666a3]",
  captionAlign = "center"
}: {
  depth: EvidenceDepth;
  explanation?: string | null;
  /** Match Trust pill caption hue for visual cohesion. */
  mutedCaptionClass?: string;
  captionAlign?: "center" | "start";
}) {
  const srId = useId();
  const btnRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [box, setBox] = useState<{ left: number; top: number } | null>(null);

  const readable = buildEvidenceTooltipText(depth, explanation);
  const compactLabel = `Evidence depth: ${EVIDENCE_DEPTH_LABEL[depth]}`;

  const updatePos = useCallback(() => {
    const el = btnRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setBox({ left: r.left + r.width / 2, top: r.top });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePos();
    const onWin = () => updatePos();
    window.addEventListener("scroll", onWin, true);
    window.addEventListener("resize", onWin);
    return () => {
      window.removeEventListener("scroll", onWin, true);
      window.removeEventListener("resize", onWin);
    };
  }, [open, updatePos]);

  const tooltip =
    open &&
    box &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        role="tooltip"
        aria-hidden="true"
        style={{
          position: "fixed",
          left: box.left,
          top: box.top - 8,
          transform: "translate(-50%, -100%)",
          zIndex: 9999
        }}
        className="pointer-events-none max-h-48 w-max min-w-[12rem] max-w-[min(18rem,calc(100vw-3rem))] overflow-y-auto rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left text-[11px] leading-snug text-slate-800 shadow-lg ring-1 ring-slate-200/70"
      >
        <span className="whitespace-pre-line">{readable}</span>
      </div>,
      document.body
    );

  return (
    <>
      <div className={`relative z-30 mt-0.5 inline-flex px-1 ${captionAlign === "start" ? "justify-start self-start" : "justify-center"}`}>
        <p id={srId} className="sr-only">
          {readable}
        </p>
        <button
          ref={btnRef}
          type="button"
          aria-label={compactLabel}
          aria-describedby={srId}
          onMouseEnter={() => {
            setOpen(true);
            updatePos();
          }}
          onMouseLeave={() => setOpen(false)}
          onFocus={() => {
            setOpen(true);
            updatePos();
          }}
          onBlur={() => setOpen(false)}
          className={`inline-flex max-w-full flex-wrap items-baseline gap-x-0.5 rounded-md px-1 py-px outline-none ring-offset-2 ring-offset-white transition hover:bg-slate-500/10 focus-visible:ring-2 focus-visible:ring-[#5666a3] ${captionAlign === "start" ? "justify-start text-left" : "justify-center text-center"} ${mutedCaptionClass}`}
        >
          <span className="text-[10px] font-medium opacity-95" aria-hidden>
            Evidence:
          </span>
          <span className="text-[10px] font-semibold text-slate-800" aria-hidden>
            {EVIDENCE_DEPTH_LABEL[depth]}
          </span>
          <span className="text-[10px] font-normal opacity-85" aria-hidden>
            {" "}
            ⓘ
          </span>
        </button>
      </div>
      {tooltip}
    </>
  );
}
