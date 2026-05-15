import type {
  AuditLogEntry,
  AlignmentDimension,
  CandidateAuditTrailStatus,
  CandidatePriorityCategory,
  CandidateReviewRow,
  CandidateTrustProfile,
  ClarificationRequest,
  ConfidenceLevel,
  HiringIntentProfile,
  JobAlignmentProfile,
  OpenPosition,
  OutreachMessage,
  ResumeAlignmentProfile,
  RoleAlignment,
  ScoreSnapshot,
  Signal,
  SuggestedAction,
  TrustSignal,
  EvidenceDepth,
  FitStatus,
  HumanReview,
  HumanReviewRecordedEvent,
  RecruiterAction,
  TrustStatus
} from "@/types/domain";
import { deriveFitStatus, deriveRecruiterAction, deriveTrustStatus } from "@/lib/recruiter/triage-status";
import { deriveRecruiterSurfacing } from "@/lib/recruiter/surfacing-context";
import { createAuditEntry } from "@/lib/audit/audit-log";
import {
  calculateCandidatePriorityComposition,
  getCandidatePriorityCategory,
  getCategoryGuidance
} from "@/lib/scoring/candidate-priority";
import { calculateScoreSnapshot, defaultScoringConfigs } from "@/lib/scoring/scoring-engine";

const now = new Date("2026-05-14T15:30:00.000Z");

function createIndexSnapshot({
  label,
  score,
  positiveSignals,
  riskFactors = [],
  missingData = [],
  sourceSystems,
  freshness = "Updated within the last 3 days"
}: {
  label: string;
  score: number;
  positiveSignals: string[];
  riskFactors?: string[];
  missingData?: string[];
  sourceSystems: string[];
  freshness?: string;
}): ScoreSnapshot {
  return {
    label,
    score,
    confidence: score >= 80 ? "High" : score >= 55 ? "Medium" : "Needs clarification",
    signalFreshness: freshness,
    lastUpdatedAt: now.toISOString(),
    sourceSystems,
    reviewStatus: "Pending review",
    explanation: {
      summary: `${label} is based on available evidence, freshness, source quality, and missing context. It supports recruiter review and does not make a hiring decision.`,
      positiveSignals: positiveSignals.map((signal) => ({
        label: signal,
        explanation: signal,
        source: sourceSystems[0] ?? "ATS"
      })),
      riskFactors: riskFactors.map((risk) => ({
        label: risk,
        explanation: risk,
        mitigation: "Use clarification before deprioritization."
      })),
      missingData
    }
  };
}

const candidateSignals: Signal[] = [
  {
    id: "sig-jd-engagement",
    label: "Job description engagement",
    category: "intent",
    direction: "positive",
    source: "Job site analytics",
    weight: 0.72,
    quality: 0.82,
    observedAt: "2026-05-13T18:30:00.000Z",
    explanation: "Candidate spent meaningful time reviewing the role details and responsibilities."
  },
  {
    id: "sig-return-visit",
    label: "Return visit",
    category: "intent",
    direction: "positive",
    source: "Job site analytics",
    weight: 0.58,
    quality: 0.75,
    observedAt: "2026-05-12T20:10:00.000Z",
    explanation: "Candidate returned to the posting after the initial visit."
  },
  {
    id: "sig-tailored-resume",
    label: "Tailored resume",
    category: "intent",
    direction: "positive",
    source: "ATS resume parser",
    weight: 0.66,
    quality: 0.7,
    observedAt: "2026-05-11T13:00:00.000Z",
    explanation: "Resume includes role-relevant examples and terms that match the posted responsibilities."
  },
  {
    id: "sig-specific-answer",
    label: "Specific custom answer",
    category: "intent",
    direction: "positive",
    source: "ATS application",
    weight: 0.62,
    quality: 0.78,
    observedAt: "2026-05-11T13:20:00.000Z",
    explanation: "Application answer references a concrete migration project and business outcome."
  },
  {
    id: "sig-response-time",
    label: "Recruiter response time",
    category: "intent",
    direction: "risk",
    source: "Email integration",
    weight: 0.36,
    quality: 0.65,
    observedAt: "2026-05-08T16:00:00.000Z",
    explanation: "A previous recruiter follow-up has not yet received a response."
  },
  {
    id: "sig-direct-exp",
    label: "Direct Experience",
    category: "alignment",
    direction: "positive",
    source: "Resume parser",
    weight: 0.8,
    quality: 0.82,
    observedAt: "2026-05-11T13:00:00.000Z",
    explanation: "Candidate has direct experience with product analytics and lifecycle experimentation."
  },
  {
    id: "sig-transferable",
    label: "Capability Transferability",
    category: "alignment",
    direction: "positive",
    source: "Resume parser",
    weight: 0.78,
    quality: 0.86,
    observedAt: "2026-05-11T13:00:00.000Z",
    explanation: "Operational analytics and customer research experience transfer well to this role."
  },
  {
    id: "sig-skill-depth",
    label: "Functional Depth",
    category: "alignment",
    direction: "risk",
    source: "ATS application",
    weight: 0.52,
    quality: 0.7,
    observedAt: "2026-05-11T13:20:00.000Z",
    explanation: "Depth with enterprise data governance is not yet clear from available materials."
  },
  {
    id: "sig-role-complexity",
    label: "Operational Scope Alignment",
    category: "alignment",
    direction: "positive",
    source: "Resume parser",
    weight: 0.6,
    quality: 0.72,
    observedAt: "2026-05-11T13:00:00.000Z",
    explanation: "Past ownership includes cross-functional rollout work with several stakeholder groups."
  },
  {
    id: "sig-env-align",
    label: "Work Environment Alignment",
    category: "alignment",
    direction: "positive",
    source: "Candidate preferences",
    weight: 0.54,
    quality: 0.76,
    observedAt: "2026-05-10T15:45:00.000Z",
    explanation: "Candidate preferences align with collaborative, documentation-heavy teams."
  },
  {
    id: "sig-email",
    label: "Verified email ownership",
    category: "verification",
    direction: "positive",
    source: "Verification provider",
    weight: 0.62,
    quality: 0.95,
    observedAt: "2026-05-11T13:10:00.000Z",
    explanation: "Candidate verified ownership of the application email address."
  },
  {
    id: "sig-phone",
    label: "Verified phone",
    category: "verification",
    direction: "positive",
    source: "Verification provider",
    weight: 0.58,
    quality: 0.9,
    observedAt: "2026-05-11T13:12:00.000Z",
    explanation: "Candidate verified a reachable phone number."
  },
  {
    id: "sig-timeline",
    label: "Timeline consistency",
    category: "verification",
    direction: "positive",
    source: "Resume parser",
    weight: 0.5,
    quality: 0.74,
    observedAt: "2026-05-11T13:00:00.000Z",
    explanation: "Resume timeline is internally consistent based on available dates."
  }
];

const employerSignals: Signal[] = [
  {
    id: "emp-review",
    label: "Recent recruiter review",
    category: "role-activity",
    direction: "positive",
    source: "ATS",
    weight: 0.8,
    quality: 0.86,
    observedAt: "2026-05-13T21:00:00.000Z",
    explanation: "Recruiter reviewed candidates for this role within the last 24 hours."
  },
  {
    id: "emp-outreach",
    label: "Recent outreach",
    category: "recruiter-responsiveness",
    direction: "positive",
    source: "Email integration",
    weight: 0.72,
    quality: 0.82,
    observedAt: "2026-05-13T17:15:00.000Z",
    explanation: "Recruiter sent new candidate outreach this week."
  },
  {
    id: "emp-interviews",
    label: "Interview activity",
    category: "role-activity",
    direction: "positive",
    source: "Scheduling integration",
    weight: 0.7,
    quality: 0.84,
    observedAt: "2026-05-12T19:00:00.000Z",
    explanation: "Two interviews were scheduled for this role in the last week."
  },
  {
    id: "emp-budget",
    label: "Budget approved",
    category: "role-structure",
    direction: "positive",
    source: "ATS requisition",
    weight: 0.68,
    quality: 0.8,
    observedAt: "2026-05-06T12:00:00.000Z",
    explanation: "Role has approved headcount and compensation range."
  },
  {
    id: "emp-manager",
    label: "Hiring manager assigned",
    category: "role-structure",
    direction: "positive",
    source: "ATS requisition",
    weight: 0.6,
    quality: 0.8,
    observedAt: "2026-05-06T12:00:00.000Z",
    explanation: "A hiring manager is assigned and interview process is defined."
  },
  {
    id: "emp-updates",
    label: "Candidate status updates",
    category: "candidate-outcome",
    direction: "risk",
    source: "ATS",
    weight: 0.42,
    quality: 0.72,
    observedAt: "2026-05-02T17:00:00.000Z",
    explanation: "Some candidate status updates have exceeded the configured response target."
  }
];

const job = {
  id: "job-senior-product-ops",
  title: "Senior Product Operations Manager",
  department: "Product",
  location: "Remote, United States",
  employmentType: "Full-time",
  compensationRange: "$145k - $175k",
  postedAt: "2026-04-29T14:00:00.000Z",
  recruiterName: "Maya Chen",
  description:
    "Lead product operations rituals, analytics workflows, research synthesis, and cross-functional planning for a growing B2B platform team."
};

export const recruiter = {
  id: "rec-maya",
  name: "Maya Chen",
  title: "Senior Recruiter",
  organizationName: "Northstar Software"
};

const lifecycleMarketingJob = {
  id: "job-lifecycle-marketing",
  title: "Lifecycle Marketing Manager",
  department: "Marketing",
  location: "Hybrid, Chicago",
  employmentType: "Full-time",
  compensationRange: "$118k - $145k",
  postedAt: "2026-05-02T14:00:00.000Z",
  recruiterName: "Maya Chen",
  description:
    "Own lifecycle campaigns, segmentation strategy, experimentation, and cross-functional activation for a B2B growth team."
};

const dataPlatformJob = {
  id: "job-data-platform-engineer",
  title: "Senior Data Platform Engineer",
  department: "Engineering",
  location: "Remote, United States",
  employmentType: "Full-time",
  compensationRange: "$165k - $205k",
  postedAt: "2026-05-06T14:00:00.000Z",
  recruiterName: "Maya Chen",
  description:
    "Build reliable data platform services, governance workflows, observability, and analytics infrastructure for product teams."
};

const roleCalibrationSampleJob = {
  id: "job-calibration-sample",
  title: "Sample Role: AI Transformation Strategist",
  department: "Strategy",
  location: "Remote, United States",
  employmentType: "Full-time",
  compensationRange: "$150k - $190k",
  postedAt: "2026-05-10T14:00:00.000Z",
  recruiterName: "Maya Chen",
  description:
    "Lead AI transformation strategy, executive advisory, change management, technical discovery, enablement design, and measurable adoption programs across enterprise clients."
};

export const openPositions: OpenPosition[] = [
  {
    ...job,
    atsProvider: "Greenhouse",
    requisitionId: "GH-2048",
    applicantCount: 7,
    reviewReadyCount: 2,
    lastSyncedAt: "2026-05-14T15:24:00.000Z"
  },
  {
    ...lifecycleMarketingJob,
    atsProvider: "Greenhouse",
    requisitionId: "GH-1182",
    applicantCount: 5,
    reviewReadyCount: 2,
    lastSyncedAt: "2026-05-14T15:18:00.000Z"
  },
  {
    ...dataPlatformJob,
    atsProvider: "Greenhouse",
    requisitionId: "GH-881",
    applicantCount: 2,
    reviewReadyCount: 1,
    lastSyncedAt: "2026-05-14T15:11:00.000Z"
  },
  {
    ...roleCalibrationSampleJob,
    atsProvider: "Greenhouse",
    requisitionId: "GH-SAMPLE-60",
    applicantCount: 5,
    reviewReadyCount: 1,
    lastSyncedAt: "2026-05-14T16:02:00.000Z"
  }
];

export const jobAlignmentProfiles: JobAlignmentProfile[] = [
  {
    jobId: job.id,
    successSummary:
      "Successful candidates can translate ambiguous product team needs into clear operating rhythms, analytics workflows, and stakeholder communication.",
    dimensions: [
      { label: "Direct Experience", value: 82, explanation: "Measures comparable problem exposure, ownership evidence, and outcome similarity without rigid title matching." },
      { label: "Capability Transferability", value: 88, explanation: "Customer research, analytics operations, systems thinking, and process design can transfer strongly." },
      { label: "Functional Depth", value: 78, explanation: "Analytics governance and operating cadence depth matter for this role." },
      { label: "Operational Scope Alignment", value: 84, explanation: "The role spans product, data, research, GTM partners, ambiguity, and stakeholder density." },
      { label: "Work Environment Alignment", value: 86, explanation: "Remote, documentation-heavy, cross-functional environment." },
      { label: "Communication & Influence Alignment", value: 88, explanation: "Clear synthesis, stakeholder translation, and influence without authority are essential." }
    ],
    recruiterQuestions: [
      {
        id: "q-product-ops-env",
        category: "Operating Style",
        question: "What environment will this person need to thrive in?",
        answer: "A distributed product team with high documentation expectations, recurring planning rituals, and frequent ambiguity."
      },
      {
        id: "q-product-ops-required",
        category: "Non-Negotiables",
        question: "Which requirements are required, preferred, or trainable?",
        answer: "Required: product operations ownership. Preferred: analytics governance. Trainable: internal tooling details."
      },
      {
        id: "q-product-ops-success",
        category: "Success Profile",
        question: "What makes someone successful in this role after 90 days?",
        answer: "They can turn scattered product inputs into a reliable operating cadence and clarify analytics workflow ownership."
      },
      {
        id: "q-product-ops-collab",
        category: "Clarification Flexibility",
        question: "What gaps are acceptable if strengths exist elsewhere?",
        answer: "A candidate with strong operating cadence and stakeholder synthesis can clarify analytics governance depth."
      }
    ]
  },
  {
    jobId: lifecycleMarketingJob.id,
    successSummary:
      "Successful candidates can own lifecycle strategy, translate segments into campaigns, and learn from experiments without overstating attribution.",
    dimensions: [
      { label: "Direct Experience", value: 84, explanation: "Lifecycle campaign ownership and comparable problem exposure are important." },
      { label: "Capability Transferability", value: 80, explanation: "Growth operations and customer messaging can transfer into lifecycle work." },
      { label: "Functional Depth", value: 82, explanation: "Segmentation, experimentation, and measurement depth are central." },
      { label: "Operational Scope Alignment", value: 76, explanation: "The role coordinates marketing, revenue, product, analytics, and campaign execution scope." },
      { label: "Work Environment Alignment", value: 72, explanation: "Hybrid team with structured planning and rapid campaign iteration." },
      { label: "Communication & Influence Alignment", value: 80, explanation: "Clear campaign rationale, stakeholder influence, and performance storytelling matter." }
    ],
    recruiterQuestions: [
      {
        id: "q-lifecycle-env",
        category: "Operating Style",
        question: "What environment will this person need to thrive in?",
        answer: "A hybrid growth team balancing fast campaign iteration with disciplined experimentation."
      },
      {
        id: "q-lifecycle-required",
        category: "Non-Negotiables",
        question: "Which requirements are required, preferred, or trainable?",
        answer: "Required: lifecycle campaign ownership. Preferred: B2B SaaS segmentation. Trainable: current stack specifics."
      },
      {
        id: "q-lifecycle-success",
        category: "Success Profile",
        question: "What makes someone successful in this role?",
        answer: "They can connect segmentation, messaging, and test design to clear lifecycle outcomes."
      }
    ]
  },
  {
    jobId: dataPlatformJob.id,
    successSummary:
      "Successful candidates can build reliable data platform services while balancing governance, observability, and product team enablement.",
    dimensions: [
      { label: "Direct Experience", value: 90, explanation: "Direct data platform or infrastructure ownership is strongly preferred." },
      { label: "Capability Transferability", value: 74, explanation: "Analytics engineering can transfer when production ownership is clear." },
      { label: "Functional Depth", value: 92, explanation: "Governance, orchestration, reliability, and observability depth matter." },
      { label: "Operational Scope Alignment", value: 88, explanation: "The role spans shared services, product data needs, operational reliability, and matrix navigation." },
      { label: "Work Environment Alignment", value: 78, explanation: "Remote-first engineering team with strong incident and design-review norms." },
      { label: "Communication & Influence Alignment", value: 76, explanation: "Technical writing and cross-team service communication are important." }
    ],
    recruiterQuestions: [
      {
        id: "q-data-env",
        category: "Operating Style",
        question: "What environment will this person need to thrive in?",
        answer: "Remote-first engineering with high ownership, design review, observability, and shared-service accountability."
      },
      {
        id: "q-data-required",
        category: "Non-Negotiables",
        question: "Which requirements are required, preferred, or trainable?",
        answer: "Required: production data platform ownership. Preferred: governance workflows. Trainable: internal orchestration conventions."
      },
      {
        id: "q-data-success",
        category: "Success Profile",
        question: "What makes someone successful in this role?",
        answer: "They can improve platform reliability while making governance workflows easier for product teams."
      }
    ]
  },
  {
    jobId: roleCalibrationSampleJob.id,
    successSummary:
      "This sample role intentionally combines strategy, technical discovery, change management, executive advisory, and adoption measurement to demonstrate when the candidate pool may be signaling job description overreach.",
    dimensions: [
      { label: "Direct Experience", value: 92, explanation: "The current description asks for direct AI transformation advisory experience." },
      { label: "Capability Transferability", value: 72, explanation: "Consulting, operations, enablement, and product strategy may transfer, but the JD does not clearly state which are acceptable." },
      { label: "Functional Depth", value: 90, explanation: "The role asks for technical AI fluency, executive strategy, and change leadership at once." },
      { label: "Operational Scope Alignment", value: 94, explanation: "The role combines advisor, operator, technical translator, and program leader responsibilities." },
      { label: "Work Environment Alignment", value: 82, explanation: "Requires comfort with executive ambiguity, client-facing work, and cross-functional delivery." },
      { label: "Communication & Influence Alignment", value: 92, explanation: "Requires executive-level narrative, technical translation, and adoption storytelling." }
    ],
    recruiterQuestions: [
      {
        id: "q-sample-env",
        category: "Operating Style",
        question: "What environment will this person need to thrive in?",
        answer: "Ambiguous enterprise advisory work with executives, technical teams, and operational stakeholders."
      },
      {
        id: "q-sample-required",
        category: "Non-Negotiables",
        question: "Which requirements are required, preferred, or trainable?",
        answer: "Unclear. This sample intentionally mixes AI strategy, technical discovery, change management, and executive advisory without separating required from preferred."
      },
      {
        id: "q-sample-success",
        category: "Success Profile",
        question: "What makes someone successful in this role?",
        answer: "This needs clarification: the role may be asking for strategy, technical discovery, and change management depth in one profile."
      },
      {
        id: "q-sample-failure",
        category: "Failure Risk",
        question: "What usually causes failure in this role?",
        answer: "Potential failure risks are overloaded scope, unclear decision authority, and expecting one person to cover strategy, technical architecture, and adoption."
      },
      {
        id: "q-sample-complexity",
        category: "Non-Negotiables",
        question: "Which requirements are truly required on day one?",
        answer: "The sample intentionally leaves this unclear to trigger a role calibration review."
      }
    ]
  }
];

function createCandidateAlignmentDimensions(input: {
  direct: number;
  transferable: number;
  depth: number;
  complexity: number;
  environment: number;
  communication: number;
}) {
  return [
    { label: "Direct Experience", value: input.direct, explanation: "Comparable problem exposure, implementation context, and evidence of ownership." },
    { label: "Capability Transferability", value: input.transferable, explanation: "Adjacent expertise, systems thinking, adaptability, and learning indicators." },
    { label: "Functional Depth", value: input.depth, explanation: "Demonstrated mastery, implementation ownership, and decision authority." },
    { label: "Operational Scope Alignment", value: input.complexity, explanation: "Evidence of navigating ambiguity, stakeholder density, scale, and execution scope." },
    { label: "Work Environment Alignment", value: input.environment, explanation: "Operational environment compatibility, not personality or culture fit." },
    { label: "Communication & Influence Alignment", value: input.communication, explanation: "Stakeholder translation, synthesis, client readiness, and cross-functional influence." }
  ];
}

export const candidateAlignmentProfiles: Record<string, AlignmentDimension[]> = {
  "cand-sam": createCandidateAlignmentDimensions({
    direct: 90,
    transferable: 84,
    depth: 86,
    complexity: 82,
    environment: 80,
    communication: 78
  }),
  "cand-olivia": createCandidateAlignmentDimensions({
    direct: 78,
    transferable: 88,
    depth: 64,
    complexity: 78,
    environment: 86,
    communication: 82
  }),
  "cand-jordan": createCandidateAlignmentDimensions({
    direct: 58,
    transferable: 90,
    depth: 62,
    complexity: 70,
    environment: 80,
    communication: 84
  }),
  "cand-morgan": createCandidateAlignmentDimensions({
    direct: 52,
    transferable: 86,
    depth: 58,
    complexity: 72,
    environment: 88,
    communication: 76
  }),
  "cand-taylor": createCandidateAlignmentDimensions({
    direct: 50,
    transferable: 66,
    depth: 48,
    complexity: 60,
    environment: 64,
    communication: 62
  }),
  "cand-alex": createCandidateAlignmentDimensions({
    direct: 28,
    transferable: 42,
    depth: 24,
    complexity: 32,
    environment: 48,
    communication: 40
  }),
  "cand-priya": createCandidateAlignmentDimensions({
    direct: 88,
    transferable: 82,
    depth: 84,
    complexity: 76,
    environment: 74,
    communication: 82
  }),
  "cand-eli": createCandidateAlignmentDimensions({
    direct: 62,
    transferable: 86,
    depth: 58,
    complexity: 70,
    environment: 72,
    communication: 78
  }),
  "cand-nadia": createCandidateAlignmentDimensions({
    direct: 54,
    transferable: 64,
    depth: 48,
    complexity: 52,
    environment: 68,
    communication: 66
  }),
  "cand-chen": createCandidateAlignmentDimensions({
    direct: 94,
    transferable: 78,
    depth: 92,
    complexity: 90,
    environment: 76,
    communication: 74
  }),
  "cand-aisha": createCandidateAlignmentDimensions({
    direct: 66,
    transferable: 86,
    depth: 72,
    complexity: 78,
    environment: 74,
    communication: 76
  }),
  "cand-mira": createCandidateAlignmentDimensions({
    direct: 78,
    transferable: 82,
    depth: 74,
    complexity: 80,
    environment: 86,
    communication: 88
  }),
  "cand-daniel": createCandidateAlignmentDimensions({
    direct: 70,
    transferable: 80,
    depth: 62,
    complexity: 76,
    environment: 78,
    communication: 84
  }),
  "cand-rosa": createCandidateAlignmentDimensions({
    direct: 44,
    transferable: 68,
    depth: 40,
    complexity: 56,
    environment: 70,
    communication: 72
  }),
  "cand-ibrahim": createCandidateAlignmentDimensions({
    direct: 38,
    transferable: 74,
    depth: 42,
    complexity: 50,
    environment: 66,
    communication: 70
  }),
  "cand-jules": createCandidateAlignmentDimensions({
    direct: 32,
    transferable: 58,
    depth: 34,
    complexity: 46,
    environment: 60,
    communication: 68
  }),
  "cand-blake": createCandidateAlignmentDimensions({
    direct: 22,
    transferable: 38,
    depth: 24,
    complexity: 26,
    environment: 48,
    communication: 42
  }),
  "cand-remy": createCandidateAlignmentDimensions({
    direct: 14,
    transferable: 32,
    depth: 20,
    complexity: 24,
    environment: 55,
    communication: 40
  })
};

/** Per-application overrides when framing differs materially by posting (fallback: `candidateAlignmentProfiles`). */
export const candidateAlignmentDimensionsByCandidateJob: Record<string, AlignmentDimension[]> = {
  [`cand-olivia:${lifecycleMarketingJob.id}`]: createCandidateAlignmentDimensions({
    direct: 86,
    transferable: 86,
    depth: 78,
    complexity: 80,
    environment: 74,
    communication: 84
  })
};

export function getCandidateAlignmentDimensions(candidateId: string, jobId: string): AlignmentDimension[] {
  const scoped = candidateAlignmentDimensionsByCandidateJob[`${candidateId}:${jobId}`];
  const fallback = candidateAlignmentProfiles[candidateId];
  return scoped ?? fallback ?? [];
}

export function findJobAlignmentProfile(jobId: string): JobAlignmentProfile | undefined {
  return jobAlignmentProfiles.find((profile) => profile.jobId === jobId);
}

type TrustFirstFields = {
  trustSignal: TrustSignal;
  trustSignalExplanation: string;
  recruiterPlainTrustWhy: string;
  recruiterPlainEvidenceNotes: string;
  recruiterSuggestedNextStep: string;
  evidenceDepth: EvidenceDepth;
  evidenceDepthExplanation: string;
  roleAlignment: RoleAlignment;
  roleAlignmentExplanation: string;
  suggestedAction: SuggestedAction;
  clarificationQuestions: string[];
  evidenceConfidence: ConfidenceLevel;
  auditStatus: CandidateAuditTrailStatus;
  /** Optional seeded recruiter accountability record for demos. */
  humanReview?: HumanReview;
  humanReviewAuditEvents?: HumanReviewRecordedEvent[];
  candidateContextSnippet?: string;
  roleSummaryOverride?: string;
  /** Optional overrides when granular signals map ambiguously into inbox bands. */
  trustStatus?: TrustStatus;
  fitStatus?: FitStatus;
  recruiterAction?: RecruiterAction;
  /** Override auto-generated inbox narration when a demo needs sharper copy. */
  surfacingBullets?: string[];
  signalFreshnessLine?: string;
  uncertaintyCue?: string;
};

function recruiterTriageRecommendedCopy(action: SuggestedAction): string {
  switch (action) {
    case "review_now":
      return "Move this profile into active review while evidence reads specific and internally consistent.";
    case "start_outreach":
      return "Consider a respectful outreach note grounded in concrete details the candidate already shared.";
    case "request_clarification":
      return "Use a short clarification pass to reduce ambiguity before prioritization—this is not rejection guidance.";
    case "review_context":
      return "Spend time validating scope and transferability; additional context may sharpen ownership depth.";
    case "keep_warm":
      return "Maintain light touch for future fit once the picture of scope and evidence becomes clearer.";
    default: {
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}

const trustFirstProfiles: Record<string, TrustFirstFields> = {
  "cand-sam": {
    trustSignal: "verified_context",
    trustSignalExplanation:
      "Resume, application narrative, and chronology read coherent for this role with specific operating examples. This describes material quality—not a verdict on the person.",
    recruiterPlainTrustWhy:
      "Sam reads as someone you can confidently shortlist into process: paperwork is specific and lines up across sources, which is why we're comfortable with Verified Context—not “perfect,” just “checks out.” For this Senior Product Ops role they look like a strong match on what the hiring manager actually asked for.",
    recruiterPlainEvidenceNotes:
      "• Résumé and application cite named forums, RACI flavor on governance, rollout examples, and timelines you can poke at in interview.\n• Nothing jumps out as title inflation or contradictory dates—we're past basic integrity skepticism.\n• Your recruiter time should go toward scope depth and scale, not rescuing flaky paperwork.",
    recruiterSuggestedNextStep:
      "Advance to hiring-manager review or schedule an interview emphasizing operating scale and analytics-governance boundaries; paperwork is sufficient to defend moving forward.",
    evidenceDepth: "specific",
    evidenceDepthExplanation:
      "Application includes concrete product operations, governance, and rollout context.",
    roleAlignment: "strong_match",
    roleAlignmentExplanation:
      "Direct product operations experience matches the core scope, including analytics governance and rollout ownership signals.",
    suggestedAction: "review_now",
    clarificationQuestions: [
      "What was the largest governance change you personally owned end-to-end, and who relied on it week to week?"
    ],
    evidenceConfidence: "High",
    auditStatus: "available",
    candidateContextSnippet: "Signals are cohesive; focus human time on scope depth and operating scale."
  },
  "cand-olivia": {
    trustSignal: "strong_evidence",
    trustSignalExplanation:
      "Application detail and resume specifics look strong; a few scope edges are still better confirmed in conversation than inferred.",
    recruiterPlainTrustWhy:
      "Olivia earns Strong Evidence in plain terms: what's on paper is unusually concrete and hangs together—you're hiring off real examples, not vibe. We'd call her a Strong Relevant Hire for Senior Product Ops: very aligned on ops + analytics rhythms, but you still owe the hiring manager a clean pass on how deep she's gone on enterprise governance (who personally moved the knobs).",
    recruiterPlainEvidenceNotes:
      "• You can cite specific stories from the résumé and application without squinting—good for recruiter-to-HM handoff.\n• Résumé, application dates, and role claims line up; no “that can't all be true” moment.\n• Open questions are narrow scope confirmations (analytics workflow ownership)—not dishonesty probes.",
    recruiterSuggestedNextStep:
      "Move to recruiter screen or respectful outreach anchored to concrete examples, and prep the hiring manager on the one governance-scope thread to clarify—not on packet reliability.",
    evidenceDepth: "consistent",
    evidenceDepthExplanation:
      "Application shows coherent lifecycle, analytics, and product operations experience.",
    roleAlignment: "relevant_match",
    roleAlignmentExplanation:
      "Strong adjacent product operations signals; enterprise governance depth merits a focused recruiter pass.",
    suggestedAction: "start_outreach",
    clarificationQuestions: [
      "Experience appears relevant—where did you own analytics workflow change vs. partner with another function?"
    ],
    evidenceConfidence: "High",
    auditStatus: "available",
    humanReview: {
      status: "reviewed_actioned",
      recruiterId: recruiter.id,
      recruiterName: recruiter.name,
      reviewedAt: "2026-05-13T18:30:00.000Z",
      recruiterDecision: "outreach"
    },
    humanReviewAuditEvents: [
      {
        eventType: "human_review_recorded",
        candidateId: "cand-olivia",
        recruiterId: recruiter.id,
        reviewedAt: "2026-05-13T18:30:00.000Z",
        trustStatusAtReview: "trusted",
        fitStatusAtReview: "relevant",
        suggestedActionAtReview: "outreach",
        recruiterDecision: "outreach"
      }
    ],
    candidateContextSnippet: "Evidence quality is high; outreach can reference the migration example from the application."
  },
  [`cand-olivia:${lifecycleMarketingJob.id}`]: {
    trustSignal: "strong_evidence",
    trustSignalExplanation:
      "Application tailoring includes concrete lifecycle experimentation and segmentation-adjacent work; materials read cohesive for campaign-driven roles.",
    recruiterPlainTrustWhy:
      "For this Lifecycle Marketing opening, Olivia is an easy Strong Evidence / Strong Match story: she's tailored the paperwork to experimentation, segmentation, readouts—not generic fluff. You're not scraping to argue fit; you're calibrating how senior stakeholder-heavy the role truly is.",
    recruiterPlainEvidenceNotes:
      "• Résumé slice and application extras match what you'd expect someone to volunteer if they'd really done lifecycle partnering.\n• Story doesn't fight with her broader ops background—we're seeing honest repositioning, not two conflicting lives.\n• Use the résumé open button to sanity-check timelines and wording before outreach—standard recruiter hygiene.",
    recruiterSuggestedNextStep:
      "Proceed to recruiter screen or hiring-manager intro for this lifecycle requisition; prioritize stakeholder-density and tooling questions—paperwork supports advancing the process.",
    evidenceDepth: "consistent",
    evidenceDepthExplanation:
      "Lifecycle experimentation and messaging alignment notes are coherent with the postings this candidate pursued.",
    roleAlignment: "strong_match",
    roleAlignmentExplanation:
      "Ownership of experimentation and lifecycle-adjacent workflows maps closely to segmentation, test design, and campaign iteration expectations.",
    suggestedAction: "review_now",
    clarificationQuestions: [
      "Describe one lifecycle experiment you owned end-to-end—hypothesis, audience definition, rollout, and how you judged success."
    ],
    evidenceConfidence: "High",
    auditStatus: "available",
    candidateContextSnippet:
      "For this lifecycle posting, experimentation signals are comparatively specific—prioritize stakeholder density and tooling depth in review."
  },
  "cand-jordan": {
    trustSignal: "emerging_evidence",
    trustSignalExplanation:
      "Transferable customer insights work is credible; product operations operating cadence signals are still forming in the materials.",
    recruiterPlainTrustWhy:
      'Emerging Evidence here means Jordan’s strongest proof is credible customer-insights execution (running studies, shipping insight packs)—we believe that work is real—but the packet is still thinner on spelled-out Product Operations ownership versus a dyed-in-the-wool PM Ops hire. Fit is Potential Match: great instincts and facilitation, fewer receipts on roadmap rituals, analytics-change ownership, rollout cadences.',
    recruiterPlainEvidenceNotes:
      "• Customer insights depth is recognizable in the résumé path—easy to defend in intake.\n• Résumé and application don’t contradict each other or read like exaggerated titles.\n• What’s missing is crisp Product Ops receipts—that is what a focused screen can clarify.",
    recruiterSuggestedNextStep:
      "Hold hiring-manager time until after a structured recruiter screen: map studies/insight delivery to roadmap forums, analytics workflows, and rollout ownership with dated examples.",
    evidenceDepth: "mixed",
    evidenceDepthExplanation:
      "Transferable customer insights experience is promising, but ownership depth needs clarification.",
    roleAlignment: "potential_match",
    roleAlignmentExplanation:
      "Relevant skills with a pivot narrative—fit depends on how collaboration and operating scope translate day to day.",
    suggestedAction: "request_clarification",
    fitStatus: "relevant",
    clarificationQuestions: [
      "How would you translate research operations into a repeatable product operating cadence for this environment?"
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending",
    candidateContextSnippet: "Signals are promising; recruiter clarification recommended before strong prioritization."
  },
  "cand-morgan": {
    trustSignal: "limited_context",
    trustSignalExplanation:
      "Stakeholder enablement artifacts are plausible, but resume-to-role specificity is thinner—more context helps interpret scope fairly.",
    recruiterPlainTrustWhy:
      'Limited Context = fair interview on Morgan is possible, but you’re translating enablement-heavy experience into SaaS Product Ops—you need the candidate to narrate parallels in plain hiring-manager English. Adjacent-match fit means strong operating muscles, fuzzier mapping to roadmap/product rituals until you clarify.',
    recruiterPlainEvidenceNotes:
      "• Enablement/process ownership tracks read consistent—titles read broadly credible.\n• Language is broader than SaaS insiders prefer—helps to ask for mapped examples in screen.\n• Treat this as scope translation—gather clearer operating examples before prioritizing.",
    recruiterSuggestedNextStep:
      "Schedule a mapping conversation: ask for one product-software initiative with PM + customer touchpoints and decision ownership before routing to the hiring manager.",
    evidenceDepth: "general",
    evidenceDepthExplanation:
      "Experience appears relevant but uses broad systems and stakeholder language with limited implementation detail.",
    roleAlignment: "adjacent_experience",
    roleAlignmentExplanation:
      "Operations strength is evident; overlap with core product operations scope depends on clarified software product exposure.",
    suggestedAction: "review_context",
    clarificationQuestions: [
      "Map one recent initiative where product, customers, and internal operators intersected—which decisions were yours?"
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending",
    candidateContextSnippet: "Experience appears relevant, but scope needs clarification—avoid reading silence as negativity."
  },
  "cand-taylor": {
    trustSignal: "emerging_evidence",
    trustSignalExplanation:
      "Evidence is still emerging: some transferable process signals exist alongside incomplete role-specific tailoring.",
    recruiterPlainTrustWhy:
      "Taylor is Emerging Evidence because you see real delivery discipline clues (workstreams, risk logs) mixed with thinner Product Ops-specific receipts. Potential Match: might be capable, JD matching is unfinished—fine for recruiter-led screening rather than shutting the door.",
    recruiterPlainEvidenceNotes:
      "• Program-style responsibilities show up—you’re not inventing transferable skills.\n• Paperwork isn’t riddled with internal conflicts; it reads compressed, not deceptive.\n• Phone screen should tighten PM/analytics handshake examples—not “prove you're not lying.”",
    recruiterSuggestedNextStep:
      "Run a focused recruiter screen on product partnership and operating-metric examples; only then decide on HM review—do not advance solely on compressed PM Ops language.",
    evidenceDepth: "mixed",
    evidenceDepthExplanation:
      "Partial product operations exposure is present, but scope and depth need more context.",
    roleAlignment: "potential_match",
    roleAlignmentExplanation:
      "Adjacent program management overlap is present; product operations ownership needs clearer examples.",
    suggestedAction: "request_clarification",
    clarificationQuestions: [
      "Where have you partnered with PMs or data partners on roadmap inputs, rollout readiness, or operating metrics?"
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending"
  },
  "cand-alex": {
    trustSignal: "limited_context",
    trustSignalExplanation:
      "Thin materials make fair evaluation harder; this invites targeted questions—not automatic deprioritization.",
    recruiterPlainTrustWhy:
      "Alex is Limited Context / Needs More Context in recruiter terms: you simply don’t have enough detail to defend the candidate in front of a hiring manager yet—this is a paperwork problem first, not a verdict on character. Emerging trust read is “we need more story,” not “we caught them lying.”",
    recruiterPlainEvidenceNotes:
      "• Very little concrete depth to cross-check—hard to greenlight, also hard to fairly trash.\n• No rich set of competing claims to compare; you're not seeing obvious date/title conflicts because there’s little to compare.\n• Best next step is targeted questions on scope and examples—calibration, not suspicion.",
    recruiterSuggestedNextStep:
      "Send a brief clarification questionnaire or recruiter screen centered on concrete product-adjacent scope and timelines; postpone hiring-manager review until responses materially strengthen the packet.",
    evidenceDepth: "thin",
    evidenceDepthExplanation:
      "Limited role-specific context is available, so recruiter clarification is recommended.",
    roleAlignment: "needs_more_context",
    roleAlignmentExplanation:
      "Insufficient role-specific anchors yet; recruiter discovery can clarify interest, scope, and evidence availability.",
    suggestedAction: "request_clarification",
    recruiterAction: "hold",
    clarificationQuestions: [
      "What product operations adjacent work exists that is closest to ambiguity plus stakeholder rollout at scale?"
    ],
    evidenceConfidence: "Needs clarification",
    auditStatus: "pending"
  },
  "cand-priya": {
    trustSignal: "verified_context",
    trustSignalExplanation:
      "Lifecycle ownership examples and timeline coherence read cleanly; tailoring matches the posting without overclaiming.",
    recruiterPlainTrustWhy:
      "Priya is the clean debrief: Verified Context + Strong Match for Lifecycle Marketing. You can walk into an HM sync and point to specific lifecycle work without apologizing for the packet. This is what “high-signal applicant paperwork” feels like.",
    recruiterPlainEvidenceNotes:
      "• Segmentation, QA/audiences, experimentation language—readable and consistent across résumé + app.\n• Reads responsible on attribution/overclaim—we’re not policing motive, but it doesn’t look bait-and-switch.\n• Use time on nuance (ownership vs partners), not on rescuing trust.",
    recruiterSuggestedNextStep:
      "Advance to HM review or schedule an onsite/loop focused on stakeholder density and experimentation ownership splits—documents support moving forward responsibly.",
    evidenceDepth: "specific",
    evidenceDepthExplanation:
      "Lifecycle experiments and segmentation details are described with concrete operating scope.",
    roleAlignment: "strong_match",
    roleAlignmentExplanation:
      "Direct lifecycle segmentation and experimentation patterns align strongly with stated responsibilities.",
    suggestedAction: "review_now",
    clarificationQuestions: ["Confirm experimentation ownership boundaries vs. centralized analytics partners."],
    evidenceConfidence: "High",
    auditStatus: "available",
    candidateContextSnippet: "Materials are clear—review can prioritize operating scale and stakeholder density."
  },
  "cand-eli": {
    trustSignal: "strong_evidence",
    trustSignalExplanation:
      "Concrete growth narratives and specificity are evident; lifecycle depth boundaries are clarifiable in conversation.",
    recruiterPlainTrustWhy:
      "Eli lands on Strong Evidence: growth story is substantive and repeatable in conversation. Strong Relevant-ish fit for Lifecycle: you're buying honest growth muscle; you verify segmentation/tool boundaries on screen rather than debating whether basics are fabricated.",
    recruiterPlainEvidenceNotes:
      "• Audiences, pacing, readouts—you can cite real examples beyond buzzwords.\n• Résumé and narrative feel aligned; not a flaky rewrite.\n• Clarify “who owned what metric” versus partners—ownership calibration, not trust failure.",
    recruiterSuggestedNextStep:
      "Run outreach or recruiter screen framing partnership boundaries and segmentation depth; if answers hold, prioritize hiring-manager conversation.",
    evidenceDepth: "consistent",
    evidenceDepthExplanation:
      "Growth and lifecycle examples read consistently across resume and application narrative.",
    roleAlignment: "relevant_match",
    roleAlignmentExplanation:
      "Adjacent growth experience maps well into lifecycle work with a few segmentation depth confirmations.",
    suggestedAction: "start_outreach",
    clarificationQuestions: ["Which lifecycle metrics did you personally defend in cross-functional reviews?"],
    evidenceConfidence: "High",
    auditStatus: "available"
  },
  "cand-nadia": {
    trustSignal: "clarification_helpful",
    trustSignalExplanation:
      "Email operations signals are plausible; B2B lifecycle strategy evidence is incomplete—clarification improves fairness.",
    recruiterPlainTrustWhy:
      'Clarification Helpful = Nadia’s credible on execution-grade email ops; what’s light for this manager-level lifecycle job is strategy ownership examples in the packet. Needs More Context fit: you owe the hiring partner an honest “we can see execution instincts, we need strategy receipts.”',
    recruiterPlainEvidenceNotes:
      "• Tactical email/campaign execution shows up—easy to believe that work happened.\n• Strategy language is thinner than the posting’s bar—fair to ask for proof in screen.\n• No “gotcha” inconsistencies—this is bar calibration, not mistrust.",
    recruiterSuggestedNextStep:
      "Request one strategy-level lifecycle example spanning segments plus measurement, then decide on HM screen—or disposition if strategy ownership cannot be evidenced.",
    evidenceDepth: "general",
    evidenceDepthExplanation:
      "Operations examples are present, but strategic lifecycle depth reads broad without implementation anchors.",
    roleAlignment: "needs_more_context",
    roleAlignmentExplanation:
      "Role relevance is unclear from current materials; additional context separates adjacent execution from strategic ownership.",
    suggestedAction: "request_clarification",
    clarificationQuestions: [
      "Share an example where you owned lifecycle strategy across segments—not only campaign execution."
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending"
  },
  "cand-chen": {
    trustSignal: "verified_context",
    trustSignalExplanation:
      "Platform and governance examples are specific; verification paths and chronology read consistent.",
    recruiterPlainTrustWhy:
      "Chen reads Verified Context + Strong Match for Data Platform: receipts on services, governance, on-call instincts match how senior platform engineers actually talk about work. You spend slot time on excellence, not on chasing ghost integrity issues.",
    recruiterPlainEvidenceNotes:
      "• Résumé cites concrete services/partners/ownership moments—not abstraction soup.\n• Dates and roles line up cleanly for verification basics.\n• Hiring manager diligence is depth/scale, not dishonesty risk.",
    recruiterSuggestedNextStep:
      "Fast-track HM review around reliability, governance, and on-call realism; interviewer prep should emphasize depth of production ownership—not document verification.",
    evidenceDepth: "specific",
    evidenceDepthExplanation:
      "Reliability and governance work is described with concrete services, partners, and ownership moments.",
    roleAlignment: "strong_match",
    roleAlignmentExplanation:
      "Direct data platform scope aligns with reliability, governance, and cross-team enablement expectations.",
    suggestedAction: "review_now",
    clarificationQuestions: ["Describe on-call and incident ownership for services you supported in production."],
    evidenceConfidence: "High",
    auditStatus: "available"
  },
  "cand-aisha": {
    trustSignal: "emerging_evidence",
    trustSignalExplanation:
      "Analytics engineering credibility is strong; platform service ownership depth is partially implied but not fully evidenced.",
    recruiterPlainTrustWhy:
      "Aisha is Emerging Evidence + Potential Match analytics-to-platform: modeling pipelines look strong; what’s still fuzzy is how much production service/on-call authority sits with her versus the team. Plain debrief: credible analytics engineer, scope questions before you sell “senior platform hire.”",
    recruiterPlainEvidenceNotes:
      "• Modeling/testing discipline reads real—good anchor for phone screen.\n• Production ownership story unevenly spelled—not contradictory, just incomplete.\n• Ask direct incident/authority questions—that’s normal diligence for this lane.",
    recruiterSuggestedNextStep:
      "Conduct a technical recruiter or HM screen focused on production services, incidents, and decision authority; defer offer-stage confidence until those boundaries are explicit.",
    evidenceDepth: "mixed",
    evidenceDepthExplanation:
      "Pipeline and modeling detail is strong; production service ownership examples are uneven across materials.",
    roleAlignment: "potential_match",
    roleAlignmentExplanation:
      "Transferable governance workflow exposure is meaningful; production platform scope should be confirmed.",
    suggestedAction: "request_clarification",
    clarificationQuestions: [
      "What production services did you operate, and what was your decision authority during incidents?"
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending"
  },
  "cand-mira": {
    trustSignal: "strong_evidence",
    trustSignalExplanation:
      "Client-facing advisory examples are specific; materials read coherent for an executive workshop-oriented profile.",
    recruiterPlainTrustWhy:
      'Mira is Strong Evidence advisory packaging with Relevant Match vs an overstuffed strategist JD: workshops, exec translation, adoption narratives read consistent. Debrief line: "credible consultant profile; confirm how hands-on technical discovery expectations really are."',
    recruiterPlainEvidenceNotes:
      "• Client-facing advisory bullets pass the sniff test across résumé/app.\n• Dates and scope don’t obvious-fight each other.\n• HM calibration is depth on technical discovery—not “is this person lying.”",
    recruiterSuggestedNextStep:
      "Align with the hiring manager on technical-discovery expectations, then schedule an interview that tests workshop vs. hands-on depth accordingly.",
    evidenceDepth: "consistent",
    evidenceDepthExplanation:
      "Advisory delivery examples and scope read steady across recent roles and application answers.",
    roleAlignment: "relevant_match",
    roleAlignmentExplanation:
      "Strong consulting-style alignment; technical discovery depth should be confirmed against the JD’s mixed scope.",
    suggestedAction: "review_now",
    clarificationQuestions: ["Where do you personally own technical discovery vs. facilitate workshops?"],
    evidenceConfidence: "High",
    auditStatus: "available"
  },
  "cand-daniel": {
    trustSignal: "emerging_evidence",
    trustSignalExplanation:
      "Change program ownership is credible; AI technical fluency vs. strategy packaging benefits from one focused pass.",
    recruiterPlainTrustWhy:
      "Daniel gets Emerging Evidence because program leadership reads real, but the boundary between “hands-on technical” and “program narrative” versus this sample JD’s breadth still needs one tight pass. Potential Match: plausible hire if HM expectations are clarified—this is scope packaging, not dishonesty.",
    recruiterPlainEvidenceNotes:
      "• Steering cadence, adoption KPI talk—concrete enough to defend interest.\n• Technical depth vs storyline is the open seam—normal for transformation profiles.\n• Use screen to pin examples, not to run a gotcha résumé audit.",
    recruiterSuggestedNextStep:
      "Hold a single structured pass separating program narrative from technical proof; route to HM only if bar clarity is achieved for this requisition.",
    evidenceDepth: "mixed",
    evidenceDepthExplanation:
      "Program examples are solid, but technical depth vs. narrative packaging needs more concrete anchors.",
    roleAlignment: "potential_match",
    roleAlignmentExplanation:
      "Relevant transformation exposure; match quality depends on how technical translation expectations are set.",
    suggestedAction: "request_clarification",
    clarificationQuestions: [
      "Additional context may help evaluate ownership depth across technical discovery and executive narrative."
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending"
  },
  "cand-rosa": {
    trustSignal: "clarification_helpful",
    trustSignalExplanation:
      "Enablement artifacts are coherent; AI transformation strategy exposure is not yet evidenced at the JD’s breadth.",
    recruiterPlainTrustWhy:
      'Rosa is Clarification Helpful because enablement/training artifacts look honest; what’s light is strategy-level AI transformation ownership against a very wide JD. Adjacent experience: good enablement muscle, role match depends on how advisory the opening truly is.',
    recruiterPlainEvidenceNotes:
      "• Enablement proof points read organized and believable.\n• Strategy claims are the gap—more “show me the decision you owned” than “I don’t trust you.”\n• Recruiter framing: separate enablement strength from strategy bar before you label it a miss.",
    recruiterSuggestedNextStep:
      "Facilitate a hiring-manager context review on required strategy depth; if the bar is pure enablement, pivot expectations—otherwise request proof of owned strategy outcomes before advancing.",
    evidenceDepth: "mixed",
    evidenceDepthExplanation:
      "Enablement examples are credible, yet strategy-scope claims need more grounding in operating detail.",
    roleAlignment: "adjacent_experience",
    roleAlignmentExplanation:
      "Operations enablement maps partially; recruiter context review can clarify transferable vs. required advisory scope.",
    suggestedAction: "review_context",
    clarificationQuestions: [
      "Identify the closest initiative to enterprise AI adoption strategy where you owned outcomes end-to-end."
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending"
  },
  "cand-ibrahim": {
    trustSignal: "emerging_evidence",
    trustSignalExplanation:
      "Product research narratives are plausible; consulting-scale enterprise context remains under-specified.",
    recruiterPlainTrustWhy:
      "Ibrahim is Emerging Evidence / Potential Match: credible product research + enablement angle, enterprise consulting-scale proof is summarized more than proved. Debrief: promising profile, needs client-scale examples before you oversell to HM.",
    recruiterPlainEvidenceNotes:
      "• Narrative is coherent—not random keyword stuffing.\n• Enterprise delivery detail is the missing layer, not cross-source lies.\n• Keep-warm posture is fair: gather proof, not suspicion.",
    recruiterSuggestedNextStep:
      "Run a recruiter screen anchored on consulting-scale engagements and stakeholder influence; postpone hiring-manager escalation until Ibrahim can cite verifiable enterprise examples.",
    evidenceDepth: "general",
    evidenceDepthExplanation:
      "Strong narrative framing with limited specificity on consulting-scale delivery and ownership splits.",
    roleAlignment: "potential_match",
    roleAlignmentExplanation:
      "Adjacent strategy and enablement overlap is interesting; breadth vs. ownership needs human framing.",
    suggestedAction: "keep_warm",
    clarificationQuestions: [
      "Signals are promising; what enterprise client context mirrors the transformation scope described here?"
    ],
    evidenceConfidence: "Medium",
    auditStatus: "pending"
  },
  "cand-jules": {
    trustSignal: "limited_context",
    trustSignalExplanation:
      "Enablement history is plausible; AI enablement signals are early—more material helps interpret readiness fairly.",
    recruiterPlainTrustWhy:
      "Jules is Limited Context: core L&D credibility reads plausible, while AI strategist depth is early relative to an experienced hire bar. Treat this as a thin packet for senior strategy ownership—not an integrity inference—and gather sharper examples before advocating strongly to stakeholders.",
    recruiterPlainEvidenceNotes:
      "• Core enablement story is believable at a basic level.\n• AI pieces are exploratory—matches honest early interest more than overstated specialist claims.\n• Next step is polite evidence gathering before deeper interviews.",
    recruiterSuggestedNextStep:
      "Request a short supplemental brief (measurable outcomes plus AI-adjacent scope) before scheduling substantive interviews.",
    evidenceDepth: "thin",
    evidenceDepthExplanation:
      "Minimal AI enablement anchors are evidenced; recruiter discovery can clarify transferable scope safely.",
    roleAlignment: "needs_more_context",
    roleAlignmentExplanation:
      "Insufficient anchors for strategy ownership vs. training delivery split; recruiter discovery recommended.",
    suggestedAction: "keep_warm",
    clarificationQuestions: [
      "Evidence is still emerging—which measurable adoption outcomes did you influence outside training delivery?"
    ],
    evidenceConfidence: "Needs clarification",
    auditStatus: "pending"
  },
  "cand-blake": {
    trustSignal: "clarification_helpful",
    trustSignalExplanation:
      "Résumé language overstates product-operations breadth relative to timelines and verifier fragments; inconsistencies warrant clarification rather than automatic acceptance.",
    recruiterPlainTrustWhy:
      "Blake is Clarification Helpful because the paperwork does not yet read as interview-ready evidence for senior product operations: headline claims imply mature PM Ops practice, while supporting detail stays generic and verifier fragments do not cleanly align with timelines. Alongside weak Sr Product Ops alignment, recruiters should treat these materials as insufficient to brief a panel unless Blake responds with discrete, corroboratable examples—not because dishonesty has been asserted, but because diligence requires stronger receipts.",
    recruiterPlainEvidenceNotes:
      "• Limited named programs, rituals, KPIs, or decision moments reviewers can reconcile across sources.\n• Tenure summaries overlap or underspecify responsibilities relative to verifier stubs.\n• The role asks for seasoned PM Ops cadence; résumé headlines outpace corroboratable depth in bullets.",
    evidenceDepth: "mixed",
    evidenceDepthExplanation:
      "Some employment anchors exist but PM Ops specificity is overstated versus what can be corroborated from available fragments.",
    roleAlignment: "needs_more_context",
    roleAlignmentExplanation:
      "Not enough plausible scope overlap for this Sr Product Ops bar from current paperwork; recruiter discovery would burden the panel without sharper receipts.",
    suggestedAction: "request_clarification",
    clarificationQuestions: [
      "List one rollout you personally owned—dates, KPI you watched, teams in the RACI—and who verifies it."
    ],
    recruiterSuggestedNextStep:
      "Issue a concise written clarification requesting one corroboratable PM Ops rollout (scope, RACI, KPI baseline/result, verifier). If Blake cannot supply it promptly, disposition as soft decline unless the HM explicitly wants a discretionary screen.",
    evidenceConfidence: "Needs clarification",
    auditStatus: "pending"
  },
  "cand-remy": {
    trustSignal: "limited_context",
    trustSignalExplanation:
      "Very little lifecycle-relevant specificity is evidenced; transferable claims are asserted without supporting detail—fair evaluation hinges on recruiter discovery, not automatic trust.",
    recruiterPlainTrustWhy:
      "Remy reads as Limited Context with very weak lifecycle relevance: experience centers on warehousing and logistics framing, while the headline suggests growth marketing without evidence of segmentation, experimentation, QA, or B2B lifecycle strategy aligned to this requisition. The profile does not presently offer corroboratable hooks for managerial lifecycle depth, which usually favors reallocating recruiter time toward stronger-qualified applicants—not because motives are inferred, but because the submission lacks substance for fair evaluation.",
    recruiterPlainEvidenceNotes:
      "• No credible lifecycle narratives—hypothesis, test design, cohorting, QA, instrumentation, or measured lift—appear in résumé or application.\n• Materials read non-specific relative to employer context and JD scope.\n• Verifiable anchors are scarce, so recruiter diligence would absorb disproportionate cycles without sharper proof.",
    evidenceDepth: "thin",
    evidenceDepthExplanation:
      "Materials are abbreviated and loosely tied to managerial lifecycle expectations; recruiter fairness recommends minimal investment until sharper evidence arrives.",
    roleAlignment: "needs_more_context",
    roleAlignmentExplanation:
      "Current evidence does not support manager-level lifecycle marketing ownership for this posting.",
    suggestedAction: "request_clarification",
    clarificationQuestions: [
      "If lifecycle work exists, cite one lifecycle experiment—from hypothesis through measurement—with teams involved."
    ],
    recruiterSuggestedNextStep:
      "Send a single targeted clarification asking for one lifecycle experiment with methodology and measurable outcome; absent a substantive reply within SLA, disposition and continue pipeline prioritization elsewhere.",
    evidenceConfidence: "Needs clarification",
    auditStatus: "pending"
  }
};

function resolveTrustFirstFields(candidateId: string, jobId: string): TrustFirstFields {
  const compositeKey = `${candidateId}:${jobId}`;
  return (
    trustFirstProfiles[compositeKey] ??
    trustFirstProfiles[candidateId] ??
    (() => {
      throw new Error(`Missing trust-first profile for candidate "${candidateId}" (job "${jobId}")`);
    })()
  );
}

function createCandidateReviewRow(input: {
  id: string;
  candidateId: string;
  jobId: string;
  candidateName: string;
  headline: string;
  location: string;
  status: string;
  source: string;
  alignment: number;
  clarification: number;
  engagement: number;
  verification: number;
  trustSignals: string[];
  needsClarification: string[];
  verificationLevel: CandidateReviewRow["verificationLevel"];
  categoryOverride?: CandidatePriorityCategory;
  lastActivityAt: string;
}): CandidateReviewRow {
  const alignmentIndex = createIndexSnapshot({
    label: "Capability Alignment Index",
    score: input.alignment,
    positiveSignals: input.trustSignals.slice(0, 3),
    riskFactors: input.needsClarification,
    sourceSystems: [input.source, "Resume parser"]
  });
  const clarificationPotentialIndex = createIndexSnapshot({
    label: "Clarification Opportunity Index",
    score: input.clarification,
    positiveSignals: ["A focused recruiter conversation could materially improve confidence."],
    missingData: input.needsClarification,
    sourceSystems: [input.source, "prioritization support"]
  });
  const intentIndex = createIndexSnapshot({
    label: "Candidate Intent Index",
    score: input.engagement,
    positiveSignals: ["Available activity signals are evaluated as engagement evidence, not effort or motivation proof."],
    sourceSystems: [input.source, "Job site analytics"]
  });
  const verificationIndex = createIndexSnapshot({
    label: "Evidence Confidence Index",
    score: input.verification,
    positiveSignals: [input.verificationLevel],
    sourceSystems: [input.source, "packet + chronology parsers"]
  });
  const composition = calculateCandidatePriorityComposition({
    alignmentIndex,
    clarificationPotentialIndex,
    intentIndex,
    verificationIndex
  });
  const category = input.categoryOverride ?? getCandidatePriorityCategory(composition.compositeScore);
  const guidance = getCategoryGuidance(category);

  const trustFirst = resolveTrustFirstFields(input.candidateId, input.jobId);
  const trustStatus = trustFirst.trustStatus ?? deriveTrustStatus(trustFirst.trustSignal, trustFirst.roleAlignment);
  const fitStatus = trustFirst.fitStatus ?? deriveFitStatus(trustFirst.roleAlignment);
  const recruiterAction = trustFirst.recruiterAction ?? deriveRecruiterAction(trustFirst.suggestedAction);

  const surfacedDefaults = deriveRecruiterSurfacing({
    trustStatus,
    fitStatus,
    recruiterAction,
    lastActivityAt: input.lastActivityAt
  });

  return {
    id: input.id,
    candidateId: input.candidateId,
    jobId: input.jobId,
    candidateName: input.candidateName,
    roleSummary: trustFirst.roleSummaryOverride ?? input.headline,
    headline: input.headline,
    location: input.location,
    status: input.status,
    source: input.source,
    candidateContextSnippet: trustFirst.candidateContextSnippet,
    category,
    categoryExplanation: guidance.explanation,
    recommendedAction: recruiterTriageRecommendedCopy(trustFirst.suggestedAction),
    trustSignals: input.trustSignals,
    needsClarification: input.needsClarification,
    verificationLevel: input.verificationLevel,
    trustSignal: trustFirst.trustSignal,
    trustSignalExplanation: trustFirst.trustSignalExplanation,
    recruiterPlainTrustWhy: trustFirst.recruiterPlainTrustWhy,
    recruiterPlainEvidenceNotes: trustFirst.recruiterPlainEvidenceNotes,
    recruiterSuggestedNextStep: trustFirst.recruiterSuggestedNextStep,
    evidenceDepth: trustFirst.evidenceDepth,
    evidenceDepthExplanation: trustFirst.evidenceDepthExplanation,
    roleAlignment: trustFirst.roleAlignment,
    roleAlignmentExplanation: trustFirst.roleAlignmentExplanation,
    suggestedAction: trustFirst.suggestedAction,
    clarificationQuestions: trustFirst.clarificationQuestions,
    evidenceConfidence: trustFirst.evidenceConfidence,
    lastUpdated: input.lastActivityAt,
    humanReview: trustFirst.humanReview,
    humanReviewAuditEvents: trustFirst.humanReviewAuditEvents,
    auditStatus: trustFirst.auditStatus,
    intentIndex,
    alignmentIndex,
    clarificationPotentialIndex,
    verificationIndex,
    composition,
    lastActivityAt: input.lastActivityAt,
    surfacingBullets: trustFirst.surfacingBullets ?? surfacedDefaults.surfacingBullets,
    signalFreshnessLine: trustFirst.signalFreshnessLine ?? surfacedDefaults.signalFreshnessLine,
    uncertaintyCue: trustFirst.uncertaintyCue ?? surfacedDefaults.uncertaintyCue,
    trustStatus,
    fitStatus,
    recruiterAction,
    trustExplanation: trustFirst.trustSignalExplanation,
    fitExplanation: trustFirst.roleAlignmentExplanation,
    actionExplanation: trustFirst.recruiterSuggestedNextStep
  };
}

export const candidateReviewRows: CandidateReviewRow[] = [
  createCandidateReviewRow({
    id: "review-sam",
    candidateId: "cand-sam",
    jobId: job.id,
    candidateName: "Samira Patel",
    headline: "Product operations manager with analytics governance and enterprise rollout experience",
    location: "Denver, CO",
    status: "Review ready",
    source: "Greenhouse",
    alignment: 88,
    clarification: 58,
    engagement: 84,
    verification: 92,
    trustSignals: ["Direct product operations ownership", "Recent role engagement", "Strong identity and experience consistency"],
    needsClarification: ["Confirm scope of analytics governance ownership"],
    verificationLevel: "Strong Verification Confidence",
    lastActivityAt: "2026-05-14T13:18:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-olivia",
    candidateId: "cand-olivia",
    jobId: job.id,
    candidateName: "Olivia Martinez",
    headline: "Product operations lead with analytics and lifecycle experimentation experience",
    location: "Austin, TX",
    status: "Clarification recommended",
    source: "Greenhouse",
    alignment: 78,
    clarification: 92,
    engagement: 62,
    verification: 86,
    trustSignals: ["Transferable product analytics experience", "Specific application answer", "Consistent resume timeline"],
    needsClarification: ["Depth with enterprise data governance", "Level of ownership on analytics workflow changes"],
    verificationLevel: "Strong Verification Confidence",
    lastActivityAt: "2026-05-13T18:30:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-olivia-lifecycle",
    candidateId: "cand-olivia",
    jobId: lifecycleMarketingJob.id,
    candidateName: "Olivia Martinez",
    headline: "Product operations lead with analytics and lifecycle experimentation experience",
    location: "Austin, TX",
    status: "Review ready",
    source: "Greenhouse",
    alignment: 84,
    clarification: 72,
    engagement: 70,
    verification: 86,
    trustSignals: [
      "Lifecycle experimentation specifics in application narrative",
      "Segmentation-oriented examples without overclaiming",
      "Cross-functional rollout coordination cues"
    ],
    needsClarification: ["Confirm breadth of experimentation ownership versus partner-supported tests"],
    verificationLevel: "Strong Verification Confidence",
    lastActivityAt: "2026-05-12T09:15:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-jordan",
    candidateId: "cand-jordan",
    jobId: job.id,
    candidateName: "Jordan Lee",
    headline: "Customer insights operator moving into product operations after a layoff",
    location: "Seattle, WA",
    status: "Clarification recommended",
    source: "Greenhouse",
    alignment: 74,
    clarification: 94,
    engagement: 48,
    verification: 78,
    trustSignals: ["Strong adjacent customer research operations", "Clear business context in work samples", "Reachable contact methods"],
    needsClarification: ["Translate research operations into product operating cadence", "Confirm preferred collaboration environment"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-10T16:20:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-morgan",
    candidateId: "cand-morgan",
    jobId: job.id,
    candidateName: "Morgan Rivera",
    headline: "Nontraditional operations leader with systems documentation and stakeholder enablement experience",
    location: "Phoenix, AZ",
    status: "Clarification recommended",
    source: "Greenhouse",
    alignment: 68,
    clarification: 90,
    engagement: 44,
    verification: 73,
    trustSignals: ["Strong process orientation", "Transferable stakeholder enablement", "Portfolio shows structured operating artifacts"],
    needsClarification: ["Map nontraditional experience to product operations scope", "Clarify software product exposure"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-09T12:45:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-taylor",
    candidateId: "cand-taylor",
    jobId: job.id,
    candidateName: "Taylor Nguyen",
    headline: "Program manager with partial product operations exposure",
    location: "Remote",
    status: "Additional signals needed",
    source: "Greenhouse",
    alignment: 58,
    clarification: 68,
    engagement: 42,
    verification: 70,
    trustSignals: ["Some process design experience", "Partial alignment to stakeholder rituals", "Verified email ownership"],
    needsClarification: ["Product team exposure", "Depth of analytics workflow experience", "Current availability"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-07T18:00:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-alex",
    candidateId: "cand-alex",
    jobId: job.id,
    candidateName: "Alex Brooks",
    headline: "Operations generalist with limited role-specific context available",
    location: "Portland, OR",
    status: "Searchable",
    source: "Greenhouse",
    alignment: 28,
    clarification: 35,
    engagement: 20,
    verification: 50,
    trustSignals: ["Reachable profile", "Some operations background"],
    needsClarification: ["Role alignment", "Current interest", "Relevant project evidence"],
    verificationLevel: "Additional Verification Recommended",
    lastActivityAt: "2026-05-03T15:40:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-priya",
    candidateId: "cand-priya",
    jobId: lifecycleMarketingJob.id,
    candidateName: "Priya Shah",
    headline: "Lifecycle marketer with segmentation, experimentation, and B2B activation experience",
    location: "Chicago, IL",
    status: "Review ready",
    source: "Greenhouse",
    alignment: 86,
    clarification: 62,
    engagement: 78,
    verification: 88,
    trustSignals: ["Direct lifecycle campaign ownership", "Strong segmentation examples", "Consistent work history"],
    needsClarification: ["Confirm experimentation ownership scope"],
    verificationLevel: "Strong Verification Confidence",
    lastActivityAt: "2026-05-14T12:10:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-eli",
    candidateId: "cand-eli",
    jobId: lifecycleMarketingJob.id,
    candidateName: "Eli Thompson",
    headline: "Growth generalist with adjacent lifecycle and customer messaging experience",
    location: "Remote",
    status: "Clarification recommended",
    source: "Greenhouse",
    alignment: 72,
    clarification: 89,
    engagement: 45,
    verification: 76,
    trustSignals: ["Adjacent growth operations experience", "Relevant customer messaging samples", "Reachable profile"],
    needsClarification: ["Lifecycle depth", "Segmentation tooling exposure", "Campaign ownership level"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-11T18:40:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-nadia",
    candidateId: "cand-nadia",
    jobId: lifecycleMarketingJob.id,
    candidateName: "Nadia Brooks",
    headline: "Email marketing specialist with limited B2B lifecycle context available",
    location: "Milwaukee, WI",
    status: "Additional signals needed",
    source: "Greenhouse",
    alignment: 54,
    clarification: 70,
    engagement: 39,
    verification: 68,
    trustSignals: ["Email operations experience", "Some campaign analytics exposure"],
    needsClarification: ["B2B lifecycle strategy", "Experimentation depth", "Cross-functional ownership"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-09T14:05:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-chen",
    candidateId: "cand-chen",
    jobId: dataPlatformJob.id,
    candidateName: "Chen Wei",
    headline: "Data platform engineer with governance, orchestration, and observability experience",
    location: "San Jose, CA",
    status: "Review ready",
    source: "Greenhouse",
    alignment: 91,
    clarification: 55,
    engagement: 76,
    verification: 90,
    trustSignals: ["Direct data platform ownership", "Strong governance examples", "Verified contact methods"],
    needsClarification: ["Confirm current availability"],
    verificationLevel: "Strong Verification Confidence",
    lastActivityAt: "2026-05-14T10:22:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-aisha",
    candidateId: "cand-aisha",
    jobId: dataPlatformJob.id,
    candidateName: "Aisha Coleman",
    headline: "Analytics engineer moving toward platform and governance systems",
    location: "Atlanta, GA",
    status: "Clarification recommended",
    source: "Greenhouse",
    alignment: 70,
    clarification: 91,
    engagement: 41,
    verification: 79,
    trustSignals: ["Strong adjacent analytics engineering", "Relevant governance workflow exposure", "Consistent timeline"],
    needsClarification: ["Platform service ownership", "Operational scale", "Production incident exposure"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-12T15:12:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-mira",
    candidateId: "cand-mira",
    jobId: roleCalibrationSampleJob.id,
    candidateName: "Mira Hassan",
    headline: "AI advisory consultant with enterprise enablement and executive workshop experience",
    location: "Boston, MA",
    status: "Review ready",
    source: "Greenhouse",
    alignment: 78,
    clarification: 66,
    engagement: 74,
    verification: 84,
    trustSignals: ["Direct AI advisory examples", "Executive workshop experience", "Consistent client-facing work history"],
    needsClarification: ["Confirm depth of technical discovery ownership"],
    verificationLevel: "Strong Verification Confidence",
    lastActivityAt: "2026-05-14T15:44:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-daniel",
    candidateId: "cand-daniel",
    jobId: roleCalibrationSampleJob.id,
    candidateName: "Daniel Kim",
    headline: "Transformation program lead with AI adoption and change management exposure",
    location: "New York, NY",
    status: "Clarification recommended",
    source: "Greenhouse",
    alignment: 68,
    clarification: 82,
    engagement: 52,
    verification: 80,
    trustSignals: ["Strong transformation program ownership", "Relevant AI adoption exposure", "Clear stakeholder communication examples"],
    needsClarification: ["Technical AI fluency", "Executive advisory depth"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-13T20:20:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-rosa",
    candidateId: "cand-rosa",
    jobId: roleCalibrationSampleJob.id,
    candidateName: "Rosa Alvarez",
    headline: "Operations enablement leader with workflow redesign and training experience",
    location: "San Diego, CA",
    status: "Additional signals needed",
    source: "Greenhouse",
    alignment: 52,
    clarification: 78,
    engagement: 48,
    verification: 72,
    trustSignals: ["Transferable enablement and workflow redesign", "Strong training delivery examples"],
    needsClarification: ["AI transformation strategy exposure", "Executive advisory context", "Technical discovery experience"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-12T11:05:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-ibrahim",
    candidateId: "cand-ibrahim",
    jobId: roleCalibrationSampleJob.id,
    candidateName: "Ibrahim Noor",
    headline: "Product strategist with AI product research and internal enablement experience",
    location: "Minneapolis, MN",
    status: "Additional signals needed",
    source: "Greenhouse",
    alignment: 48,
    clarification: 84,
    engagement: 42,
    verification: 76,
    trustSignals: ["AI product research exposure", "Transferable strategy and enablement experience"],
    needsClarification: ["Enterprise consulting context", "Change management ownership", "Technical implementation depth"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-11T17:18:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-jules",
    candidateId: "cand-jules",
    jobId: roleCalibrationSampleJob.id,
    candidateName: "Jules Bennett",
    headline: "Learning and development specialist with emerging AI enablement interest",
    location: "Remote",
    status: "Searchable",
    source: "Greenhouse",
    alignment: 38,
    clarification: 64,
    engagement: 35,
    verification: 70,
    trustSignals: ["Relevant enablement background", "Some AI training interest"],
    needsClarification: ["Strategy ownership", "AI technical fluency", "Enterprise transformation scope"],
    verificationLevel: "Moderate Verification Confidence",
    lastActivityAt: "2026-05-10T19:35:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-blake",
    candidateId: "cand-blake",
    jobId: job.id,
    candidateName: "Blake Kessler",
    headline: "Product operations leader seeking remote strategy-forward roles",
    location: "Tampa, FL",
    status: "Additional signals needed",
    source: "Greenhouse",
    alignment: 28,
    clarification: 92,
    engagement: 41,
    verification: 48,
    trustSignals: ["Employment anchors present", "Application submitted"],
    needsClarification: [
      "Align résumé dates with verifier outcomes",
      "Substantiate product operations ownership versus generic stakeholder language",
      "Provide one measurable rollout attributable to Blake"
    ],
    verificationLevel: "Additional Verification Recommended",
    lastActivityAt: "2026-05-07T09:42:00.000Z"
  }),
  createCandidateReviewRow({
    id: "review-remy",
    candidateId: "cand-remy",
    jobId: lifecycleMarketingJob.id,
    candidateName: "Remy Vogel",
    headline: "Operations professional | growth hacker mindset open to hybrid opportunities",
    location: "Columbus, OH",
    status: "Searchable",
    source: "Greenhouse",
    alignment: 24,
    clarification: 88,
    engagement: 28,
    verification: 44,
    trustSignals: ["Warehouse leadership references listed"],
    needsClarification: [
      "Lifecycle marketing ownership absent from paperwork",
      "No segmentation or experimentation evidence",
      "Application appears template-driven for unrelated roles"
    ],
    verificationLevel: "Additional Verification Recommended",
    lastActivityAt: "2026-05-06T21:08:00.000Z"
  })
];

export const candidateTrustProfiles: CandidateTrustProfile[] = [
  {
    candidate: {
      id: "cand-olivia",
      name: "Olivia Martinez",
      headline: "Product operations lead with analytics and lifecycle experimentation experience",
      location: "Austin, TX",
      email: "olivia@example.com",
      strategyPattern: "Career Pivot Candidate",
      evidenceDepth: "consistent",
      evidenceDepthExplanation:
        "Application shows coherent lifecycle, analytics, and product operations experience.",
      workEnvironmentPreferences: [
        { label: "Remote readiness", value: 88, explanation: "Has led distributed team rituals." },
        { label: "Ambiguity tolerance", value: 74, explanation: "Comfortable building process from incomplete inputs." },
        { label: "Process orientation", value: 92, explanation: "Strong documentation and operating cadence signals." }
      ]
    },
    job,
    application: {
      id: "app-olivia-product-ops",
      candidateId: "cand-olivia",
      jobId: job.id,
      status: "Clarification recommended",
      source: "Greenhouse",
      submittedAt: "2026-05-11T13:20:00.000Z",
      lastActivityAt: "2026-05-13T18:30:00.000Z"
    },
    intentIndex: calculateScoreSnapshot({
      label: "Candidate Intent Index",
      signals: candidateSignals.filter((signal) => signal.category === "intent"),
      config: defaultScoringConfigs.intent,
      now
    }),
    alignmentIndex: {
      ...calculateScoreSnapshot({
        label: "Candidate Alignment Index",
        signals: candidateSignals.filter((signal) => signal.category === "alignment"),
        config: defaultScoringConfigs.alignment,
        now
      }),
      dimensions: [
        { label: "Direct Experience", value: 78, explanation: "Relevant product operations and analytics ownership." },
        { label: "Capability Transferability", value: 86, explanation: "Customer insights and operating rhythms transfer strongly." },
        { label: "Functional Depth", value: 64, explanation: "Data governance depth needs clarification." },
        { label: "Operational Scope Alignment", value: 74, explanation: "Has launched new workflows with incomplete inputs." },
        { label: "Work Environment Alignment", value: 88, explanation: "Strong evidence of distributed collaboration." },
        { label: "Communication & Influence Alignment", value: 82, explanation: "Clear examples of stakeholder updates and synthesis." }
      ]
    },
    verificationIndex: calculateScoreSnapshot({
      label: "Verification Confidence Index",
      signals: candidateSignals.filter((signal) => signal.category === "verification"),
      config: defaultScoringConfigs.verification,
      now
    }),
    signals: candidateSignals
  }
];

export const hiringIntentProfile: HiringIntentProfile = {
  job,
  hiringIntentIndex: calculateScoreSnapshot({
    label: "Employer Hiring Intent Index",
    signals: employerSignals,
    config: defaultScoringConfigs.hiringIntent,
    now
  }),
  signals: employerSignals
};

export const clarificationRequests: ClarificationRequest[] = [
  {
    id: "clar-olivia-governance",
    candidateId: "cand-olivia",
    applicationId: "app-olivia-product-ops",
    candidateName: "Olivia Martinez",
    roleTitle: job.title,
    reason:
      "Candidate shows strong alignment across product operations, analytics, and communication, but available materials do not yet clarify enterprise data governance depth.",
    suggestedAction:
      "Send an editable clarification note asking for a concrete example of data governance ownership before changing process priority.",
    suggestedQuestions: [
      "Can you share a brief example of a data governance or analytics workflow you improved?",
      "What level of ownership did you have in that work?",
      "Which teams or systems were involved?"
    ],
    confidence: "Medium",
    signalFreshness: "Updated within the last day",
    status: "Open"
  }
];

export const outreachMessages: OutreachMessage[] = [
  {
    id: "outreach-olivia",
    clarificationRequestId: "clar-olivia-governance",
    subject: "A quick follow-up on your product operations experience",
    status: "Draft",
    aiDisclosureIncluded: true,
    generatedBody: `Hi Olivia,

I'm Maya Chen, the recruiter supporting this role.

I'm reaching out because your background shows several areas that align well with what we're looking for, and I'd like to better understand part of your experience before we move further in the process.

To help us evaluate candidates more fairly and consistently, we use AI-assisted workflows to support our recruiting team with follow-up and clarification steps. Human recruiters still review candidate responses and make process decisions.

One area I'd appreciate more detail on is your experience with data governance or analytics workflow ownership. When you have a moment, could you share:
- a brief example of how you've used it,
- the level of ownership you had,
- and the type of environment or project where you applied it?

Feel free to answer in whatever format is most comfortable for you. We're primarily looking for clarity and context around your real-world experience.

We know many candidates use tools, templates, or AI assistance during the job search process, and we do not discourage that. Our goal is simply to better understand your experience and ensure qualified candidates are reviewed fairly.

Looking forward to hearing from you.

— Maya Chen`,
    editedBody: `Hi Olivia,

I'm Maya Chen, the recruiter supporting this role.

Your product operations and analytics background looks relevant for our Senior Product Operations Manager opening. Before we move further, I'd like to better understand your experience with data governance or analytics workflow ownership.

To help us evaluate candidates more fairly and consistently, we use AI-assisted workflows to support our recruiting team with follow-up and clarification steps. Human recruiters still review candidate responses and make process decisions.

Could you share a brief example of a workflow you improved, the level of ownership you had, and the teams or systems involved?

We know many candidates use tools, templates, or AI assistance during the job search process, and we do not discourage that. We're primarily looking for clarity and context around your real-world experience.

Looking forward to hearing from you.

— Maya Chen`
  }
];

export const resumeAlignmentProfile: ResumeAlignmentProfile = {
  candidateName: "Olivia Martinez",
  roleTitle: job.title,
  strengths: [
    "Product operations rituals and roadmap planning are clearly represented.",
    "Analytics workflow experience maps well to the role's operating cadence needs.",
    "Customer research synthesis is a strong adjacent signal for product team enablement."
  ],
  missingContext: [
    "Depth of enterprise data governance ownership is unclear.",
    "Resume mentions dashboards but does not state which metrics changed.",
    "Collaboration model with engineering and data teams could be more specific."
  ],
  transferableSkillOpportunities: [
    "Translate customer research operations into product feedback loop ownership.",
    "Frame lifecycle experimentation as cross-functional product operating experience.",
    "Connect process documentation to remote team enablement."
  ],
  depthGaps: [
    "Clarify whether analytics work involved direct ownership, coordination, or exposure.",
    "Add one concrete project outcome if accurate and available."
  ],
  workEnvironmentAlignment: [
    { label: "Remote readiness", value: 88, explanation: "Resume supports distributed collaboration." },
    { label: "Process orientation", value: 92, explanation: "Strong examples of rituals and documentation." },
    { label: "Pace preference", value: 76, explanation: "Startup and scale-up operating examples are present." },
    { label: "Collaboration intensity", value: 84, explanation: "Cross-functional work appears throughout the resume." }
  ],
  suggestions: [
    {
      id: "resume-sug-1",
      title: "Add one evidence-backed analytics outcome",
      currentText: "Supported product analytics workflows for lifecycle programs.",
      suggestedText:
        "Supported product analytics workflows for lifecycle programs by coordinating metric definitions, dashboard QA, and weekly insight reviews with product and data partners.",
      rationale:
        "This adds specificity without inventing metrics or overstating ownership.",
      requiresApproval: true
    },
    {
      id: "resume-sug-2",
      title: "Clarify ownership level",
      suggestedText:
        "Use wording such as 'coordinated', 'owned', or 'contributed to' based on your actual role in the project.",
      rationale:
        "Recruiters can evaluate experience more fairly when ownership level is clear.",
      requiresApproval: true
    }
  ],
  writingTransparency: {
    specificity:
      "Several bullets are specific, but analytics and governance examples would be stronger with project context.",
    genericPhrasing:
      "Some sections may read as generic. Consider adding a specific example, metric, tool, project, or business outcome.",
    repetition:
      "The phrase 'cross-functional' appears several times; vary wording only where it improves clarity.",
    evidence:
      "Add evidence for the highest-priority role requirement rather than adding unsupported claims.",
    recruiterCredibility:
      "The resume is credible when it distinguishes direct ownership from adjacent experience."
  }
};

export const auditLogs: AuditLogEntry[] = [
  createAuditEntry({
    actor: "Maya Chen",
    action: "Generated clarification outreach draft",
    sourceSystem: "TrustPath LLM workflow",
    dataUsed: [
      "Candidate Alignment Index",
      "Verification Confidence Index",
      "ATS application answer",
      "Resume parser summary"
    ],
    generatedOutput: "Clarification message for data governance experience",
    edited: true,
    sent: false,
    scoreBefore: 72,
    scoreAfter: 72,
    explanation:
      "Generated output was limited to clarification wording and did not make a process decision."
  }),
  createAuditEntry({
    actor: "TrustPath scoring job",
    action: "Refreshed Employer Hiring Intent Index",
    sourceSystem: "Mock ATS and scheduling adapters",
    dataUsed: ["Recruiter review timestamp", "Interview scheduled timestamp", "Budget approval flag"],
    generatedOutput: "Hiring intent score and explanation",
    edited: false,
    sent: false,
    scoreBefore: 78,
    scoreAfter: 84,
    explanation:
      "Recent interview scheduling and recruiter review increased confidence while delayed status updates remained visible as a risk factor."
  })
];
