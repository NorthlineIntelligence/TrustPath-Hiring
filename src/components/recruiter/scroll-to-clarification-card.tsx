"use client";

import { useEffect } from "react";

/** Scrolls the clarification queue to the card for `candidateId` when present in the URL. */
export function ScrollToClarificationCandidate({ candidateId }: { candidateId?: string }) {
  useEffect(() => {
    if (!candidateId) return;
    const el = document.getElementById(`clarification-candidate-${candidateId}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [candidateId]);

  return null;
}
