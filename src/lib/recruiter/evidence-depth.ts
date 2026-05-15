import type { EvidenceDepth } from "@/types/domain";

export const EVIDENCE_DEPTH_LABEL: Record<EvidenceDepth, string> = {
  specific: "Specific",
  consistent: "Consistent",
  general: "General",
  mixed: "Mixed",
  thin: "Thin"
};

/** Operational glossary definitions (shown in hints and Signal guide)—not judgments about motive or origin. */
export const EVIDENCE_DEPTH_TOOLTIP: Record<EvidenceDepth, string> = {
  specific:
    "Application includes concrete role, scope, ownership, or implementation detail.",
  consistent:
    "Resume, timeline, and role claims appear coherent across available materials.",
  general:
    "Some claims are broad or polished but lack operational detail. Clarification may help.",
  mixed:
    "Some strong evidence is present, but parts of the experience need more context.",
  thin:
    "Not enough contextual evidence is available to assess experience depth confidently."
};

/** SR / tooltip body: recruiter-specific note plus shared meaning of the label. */
export function buildEvidenceTooltipText(depth: EvidenceDepth, materialsNote?: string | null): string {
  const meaning = EVIDENCE_DEPTH_TOOLTIP[depth];
  const trimmed = materialsNote?.trim();
  if (!trimmed) return meaning;
  return `${trimmed}\n\nWhat this label means:\n${meaning}`;
}
