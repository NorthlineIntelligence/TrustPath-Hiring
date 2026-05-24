export type ConfidenceLevel = "High" | "Medium" | "Needs clarification";

export type ReviewStatus = "Pending review" | "Reviewed" | "Human override";

export type SignalDirection = "positive" | "risk" | "missing" | "neutral";

export type JsonValue =
  | string
  | number
  | boolean
  | null
  | JsonObject
  | JsonArray;

export interface JsonObject {
  [key: string]: JsonValue;
}

export type JsonArray = JsonValue[];

export type SignalCategory =
  | "intent"
  | "alignment"
  | "clarification"
  | "verification"
  | "role-activity"
  | "recruiter-responsiveness"
  | "role-structure"
  | "market"
  | "candidate-outcome";

export type Signal = {
  id: string;
  label: string;
  category: SignalCategory;
  direction: SignalDirection;
  source: string;
  weight: number;
  quality: number;
  observedAt: string;
  explanation: string;
};

export type PositiveSignal = {
  label: string;
  explanation: string;
  source: string;
};

export type RiskFactor = {
  label: string;
  explanation: string;
  mitigation: string;
};

export type ScoreExplanation = {
  summary: string;
  positiveSignals: PositiveSignal[];
  riskFactors: RiskFactor[];
  missingData: string[];
};

export type ScoreSnapshot = {
  label: string;
  score: number;
  confidence: ConfidenceLevel;
  signalFreshness: string;
  lastUpdatedAt: string;
  sourceSystems: string[];
  reviewStatus: ReviewStatus;
  explanation: ScoreExplanation;
};

export type AlignmentDimension = {
  label: string;
  value: number;
  explanation: string;
};

/** How concrete or complete application materials appear—never a judgment about motive or origin. */
export type EvidenceDepth =
  | "specific"
  | "consistent"
  | "general"
  | "mixed"
  | "thin";

export type Candidate = {
  id: string;
  name: string;
  headline: string;
  location: string;
  email: string;
  strategyPattern: string;
  workEnvironmentPreferences: AlignmentDimension[];
  /** Present when recruiter-facing evidence summaries are synced for this profile. */
  evidenceDepth?: EvidenceDepth;
  evidenceDepthExplanation?: string;
  /** Optional recruiter accountability snapshot when surfaced separately from ATS rows. */
  humanReview?: HumanReview;
};

export type Recruiter = {
  id: string;
  name: string;
  title: string;
  organizationName: string;
};

export type Job = {
  id: string;
  title: string;
  department: string;
  location: string;
  employmentType: string;
  compensationRange: string;
  postedAt: string;
  recruiterName: string;
  description: string;
};

export type Application = {
  id: string;
  candidateId: string;
  jobId: string;
  status: string;
  source: string;
  submittedAt: string;
  lastActivityAt: string;
};

export type CandidateTrustProfile = {
  candidate: Candidate;
  job: Job;
  application: Application;
  intentIndex: ScoreSnapshot;
  alignmentIndex: ScoreSnapshot & {
    dimensions: AlignmentDimension[];
  };
  clarificationPotentialIndex?: ScoreSnapshot;
  verificationIndex: ScoreSnapshot;
  signals: Signal[];
};

export type CandidatePriorityCategory =
  | "High Priority — Active Alignment"
  | "High Potential — Clarification Recommended"
  | "Emerging Potential — Additional Signals Needed"
  | "Limited Current Signals";

/** Application coherence / evidence quality band for recruiter list UX (non-punitive, not authenticity judgment). */
export type TrustSignal =
  | "verified_context"
  | "strong_evidence"
  | "emerging_evidence"
  | "limited_context"
  | "clarification_helpful";

/** Candidate-to-role relevance band (readable in list; internal scores remain in snapshots). */
export type RoleAlignment =
  | "strong_match"
  | "relevant_match"
  | "potential_match"
  | "adjacent_experience"
  | "needs_more_context";

/** Suggested recruiter next step label (supports judgment; never auto-rejection). */
export type SuggestedAction =
  | "review_now"
  | "start_outreach"
  | "request_clarification"
  | "review_context"
  | "keep_warm";

/** Compact recruiter-inbox trust band — coherence of materials for review, not identity verification. */
export type TrustStatus = "trusted" | "clarify" | "needs_context";

/** Compact role-fit band for triage lists. */
export type FitStatus = "strong" | "relevant" | "adjacent" | "clarify";

/** Compact suggested recruiter move for triage lists. */
export type RecruiterAction = "review" | "outreach" | "clarify" | "hold";

export type HumanReviewStatus = "pending" | "reviewed" | "reviewed_actioned" | "reviewed_overridden";

/** Recorded recruiter-owned decision after reviewing surfaced signals (not AI approval). */
export type RecruiterDecision = "review" | "outreach" | "clarify" | "hold" | "override";

export type OverrideReason =
  | "candidate_stronger_than_surfaced"
  | "candidate_less_aligned_than_surfaced"
  | "trust_concerns_resolved_manually"
  | "need_hiring_manager_input"
  | "hiring_priorities_changed"
  | "other";

export type HumanReview = {
  status: HumanReviewStatus;
  recruiterId: string;
  recruiterName: string;
  reviewedAt: string;
  recruiterDecision: RecruiterDecision;
  recruiterNotes?: string;
  overrideReason?: OverrideReason;
  overrideReasonText?: string;
};

/** Audit payload when a recruiter records accountability review (mock/local persistence). */
export type HumanReviewRecordedEvent = {
  eventType: "human_review_recorded";
  candidateId: string;
  recruiterId: string;
  reviewedAt: string;
  trustStatusAtReview: TrustStatus;
  fitStatusAtReview: FitStatus;
  suggestedActionAtReview: RecruiterAction;
  recruiterDecision: RecruiterDecision;
  overrideReason?: OverrideReason;
  /** Present when override reason is `other`. */
  overrideReasonText?: string;
  recruiterNotes?: string;
};

export type CandidateAuditTrailStatus = "available" | "pending";

export type CandidatePriorityComposition = {
  alignmentConfidence: number;
  clarificationPotential: number;
  engagementSignals: number;
  verificationConfidence: number;
  compositeScore: number;
};

export type CandidateReviewRow = {
  id: string;
  candidateId: string;
  jobId: string;
  candidateName: string;
  /** Display summary of current/recent relevance (often mirrors legacy headline copy). */
  roleSummary: string;
  headline: string;
  location: string;
  status: string;
  source: string;
  /** Optional recruiter-facing cue (one line). Not a score. */
  candidateContextSnippet?: string;
  category: CandidatePriorityCategory;
  categoryExplanation: string;
  recommendedAction: string;
  /** Evidence bullets interpreted as coherence / consistency signals, not accusations. */
  trustSignals: string[];
  needsClarification: string[];
  verificationLevel:
    | "Strong Verification Confidence"
    | "Moderate Verification Confidence"
    | "Additional Verification Recommended";
  /** Readable trust / evidence band for triage (distinct from `trustSignals` evidence bullets). */
  trustSignal: TrustSignal;
  trustSignalExplanation: string;
  /**
   * Plain language: how you’d justify the trust signal to a HM or recruiter peer (no model jargon).
   */
  recruiterPlainTrustWhy: string;
  /**
   * Plain language: specifics from résumé/application that back that justification—facts a screener can cite.
   */
  recruiterPlainEvidenceNotes: string;
  /**
   * One clear recruiting move (screen, clarification, HM handoff, hold, or disposition) aligned with the read above.
   */
  recruiterSuggestedNextStep: string;
  /**
   * Describes material specificity/clarity—not candidate intent or sourcing channel.
   */
  evidenceDepth: EvidenceDepth;
  /** Candidate-specific recruiter note augmenting the shared evidence-depth glossary. */
  evidenceDepthExplanation: string;
  roleAlignment: RoleAlignment;
  roleAlignmentExplanation: string;
  suggestedAction: SuggestedAction;
  clarificationQuestions: string[];
  evidenceConfidence: ConfidenceLevel;
  lastUpdated: string;
  /** Structured recruiter accountability record—signals reviewed + intentional next-step ownership. */
  humanReview?: HumanReview;
  /** Append-only mock trail for recorded recruiter reviews on this application row. */
  humanReviewAuditEvents?: HumanReviewRecordedEvent[];
  auditStatus: CandidateAuditTrailStatus;
  intentIndex: ScoreSnapshot;
  alignmentIndex: ScoreSnapshot;
  clarificationPotentialIndex: ScoreSnapshot;
  verificationIndex: ScoreSnapshot;
  composition: CandidatePriorityComposition;
  lastActivityAt: string;
  /** Operational bullets: why this application is showing up for attention now (non-predictive). */
  surfacingBullets: string[];
  /** ATS / workflow freshness cue for recruiter prioritization (not capability judgment). */
  signalFreshnessLine: string;
  /** Optional plain-language acknowledgement of incomplete information or low confidence interpretation. */
  uncertaintyCue?: string;
  /** Short labels for recruiter triage inbox (derived from granular signals unless overridden per profile). */
  trustStatus: TrustStatus;
  fitStatus: FitStatus;
  recruiterAction: RecruiterAction;
  /** Supporting context on candidate detail screens and calibration—not meant for bulk list reading. */
  trustExplanation: string;
  fitExplanation: string;
  actionExplanation: string;
};

/**
 * ATS-sourced resume material for one application (`CandidateReviewRow.id`).
 * In production, TrustPath streams or links to provider storage rather than retaining the canonical file here.
 */
export type ApplicationResumeAttachment = {
  fileName: string;
  provider: string;
  lastSyncedFromAtsAt: string;
  /** Extracted plaintext for recruiter review (full document access stays in the ATS). */
  contentPlainText: string;
};

export type OpenPosition = Job & {
  atsProvider: string;
  requisitionId: string;
  /** Demo: keep aligned with count of `candidateReviewRows` for this job unless modeling a partial inbox. */
  applicantCount: number;
  lastSyncedAt: string;
  /** Demo seed: trusted packet + strong/relevant alignment queue size (keep in sync with mock candidates when possible). */
  reviewReadyCount: number;
};

export type RecruiterRoleQuestion = {
  id: string;
  question: string;
  answer: string;
  category:
    | "Non-Negotiables"
    | "Success Profile"
    | "Failure Risk"
    | "Operating Style"
    | "Hiring Urgency"
    | "Clarification Flexibility"
    | "Environment"
    | "Collaboration"
    | "Role Complexity";
};

export type JobAlignmentProfile = {
  jobId: string;
  dimensions: AlignmentDimension[];
  recruiterQuestions: RecruiterRoleQuestion[];
  successSummary: string;
};

export type HiringIntentProfile = {
  job: Job;
  hiringIntentIndex: ScoreSnapshot;
  signals: Signal[];
};

export type ClarificationRequest = {
  id: string;
  candidateId: string;
  applicationId: string;
  candidateName: string;
  roleTitle: string;
  reason: string;
  suggestedAction: string;
  suggestedQuestions: string[];
  confidence: ConfidenceLevel;
  signalFreshness: string;
  status: "Open" | "Drafted" | "Sent" | "Responded" | "Reviewed";
};

export type OutreachMessage = {
  id: string;
  clarificationRequestId: string;
  subject: string;
  generatedBody: string;
  editedBody: string;
  status: "Draft" | "Edited" | "Sent";
  aiDisclosureIncluded: boolean;
};

export type ResumeSuggestion = {
  id: string;
  title: string;
  currentText?: string;
  suggestedText: string;
  rationale: string;
  requiresApproval: boolean;
};

export type ResumeAlignmentProfile = {
  candidateName: string;
  roleTitle: string;
  strengths: string[];
  missingContext: string[];
  transferableSkillOpportunities: string[];
  depthGaps: string[];
  workEnvironmentAlignment: AlignmentDimension[];
  suggestions: ResumeSuggestion[];
  writingTransparency: {
    specificity: string;
    genericPhrasing: string;
    repetition: string;
    evidence: string;
    recruiterCredibility: string;
  };
};

export interface PaginatedResponse<T> {
  items: T[];
  total:number;
  limit: number;
  offset: number;
}

export type AuditLogEntry = {
  id:string,
   application: {
    id: string;
    candidateId: string;
    candidateName: string;
    jobId: string;
    jobTitle: string;
  };
  scoreBefore:{
    alignment_score: number,
    verification_score: number,
  };
  scoreAfter:{
    alignment_score: number,
    verification_score: number,
  };
  sourceSystem: string;
  action: string;

  actor: {
    id: string;
    name: string;
  };

  explanation: string;
  isEdited: boolean;
  isSent: boolean;
  createdAt: string;
  dataUsed:JsonValue;
}

export type IntegrationAdapter = {
  id: string;
  provider: string;
  kind:
    | "ATS"
    | "Job board"
    | "Scheduling"
    | "CRM"
    | "Communication"
    | "Verification";
  status: "Mocked" | "Ready to configure" | "Planned";
  capabilities: string[];
};
