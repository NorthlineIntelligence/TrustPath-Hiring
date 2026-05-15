# TrustPath Hiring Architecture Plan

## Product Positioning

TrustPath is one unified web application marketed as two products:

- Recruiter Trust Platform: transparent hiring intelligence for recruiters, recruiting teams, and employers.
- Candidate Trust Platform: trust infrastructure for candidates evaluating roles, employers, and their own application readiness.

The platform is a decision-support and clarification system. It never auto-rejects, never makes final hiring decisions, and never ranks candidates solely by AI output. Its purpose is to help more qualified people reach fair conversations by making intent, alignment, verification confidence, and employer hiring intent explainable.

## Suggested Folder Structure

```txt
src/
  app/
    page.tsx
    recruiter/
      page.tsx
      candidates/[candidateId]/page.tsx
      clarification/page.tsx
      outreach/page.tsx
      audit/page.tsx
      integrations/page.tsx
    candidate/
      page.tsx
      job-trust/page.tsx
      resume-alignment/page.tsx
      employer-intent/page.tsx
  components/
    charts/
    layout/
    trust/
    ui/
  data/
    mock-data.ts
  lib/
    audit/
    guardrails/
    integrations/
    llm/
    scoring/
    validation/
  types/
    domain.ts
prisma/
  schema.prisma
docs/
  architecture-plan.md
```

## Database Schema

Core entities:

- User: authenticated actor with organization membership and role.
- Organization: tenant boundary for recruiters, employers, and integrations.
- Recruiter: recruiter profile tied to a user and organization.
- Candidate: candidate profile with resumes, preferences, applications, and responses.
- Job: role metadata, hiring process state, and employer intent attributes.
- Application: candidate-to-job join with workflow status, timestamps, and recruiter ownership.
- Resume: structured resume metadata and source document references.
- CandidateSignal / EmployerSignal: normalized evidence records with source, observed timestamp, weight, and quality.
- IntentIndex / AlignmentIndex / VerificationIndex / HiringIntentIndex: explainable score snapshots.
- ClarificationRequest: human-review workflow for missing or ambiguous candidate context.
- OutreachMessage: generated, edited, and sent recruiter communications.
- CandidateResponse: response capture for clarification and follow-up.
- AuditLog: immutable defensibility trail for score changes, AI outputs, edits, sends, and responses.
- IntegrationConnection: ATS/job board/scheduling/CRM/verification connection metadata.
- SignalSource / SignalFreshness / ScoreExplanation / RiskFactor / PositiveSignal: reusable evidence primitives.
- ResumeSuggestion / WorkEnvironmentPreference: candidate-side readiness and alignment models.

The Prisma schema uses tenant IDs on organization-scoped records, enum-backed statuses, JSON fields for extensible explanations, and timestamps for freshness and auditability.

## Component Map

- AppShell: shared navigation, portal switching, and page container.
- ProductHero: dual positioning landing page section.
- DashboardMetricCard: score, confidence, freshness, and status summary.
- SignalExplanationCard: plain-English evidence summary with positives, risk factors, and missing data.
- TrustRadarChart: alignment dimensions rendered as a radar/web chart.
- SignalTimeline: activity freshness and audit timeline.
- ClarificationCard: reason, suggested action, suggested questions, and human review controls.
- OutreachComposer: editable AI-assisted message composer with disclosure copy.
- AuditPanel: who, what data, output, edit status, send status, score changes, and source system.
- IntegrationCard: mock adapter status and capability description.
- ResumeSuggestionList: honest resume tailoring suggestions requiring candidate approval.

## Scoring Engine Design

Scores are modular and explainable. Each scoring function accepts typed signals, configurable weights, and a scoring clock, then returns:

- score value
- confidence level
- signal freshness
- supporting positive signals
- risk factors
- missing data
- plain-English explanation
- last updated timestamp
- source systems
- human review status

Recency weighting uses exponential decay so older evidence contributes less. Confidence reflects signal quality, freshness, and coverage, not certainty. Scores avoid binary claims and use language such as higher confidence, needs clarification, active signals, risk factors, and evidence available.

Initial scoring modules:

- Candidate Intent Index: role-specific engagement and responsiveness.
- Candidate Alignment Index: experience, transferable skill, and work environment alignment.
- Candidate Verification Confidence Index: ethical reachability and consistency signals.
- Employer Hiring Intent Index: employer role activity, responsiveness, structure, market signals, and outcomes.
- Resume-to-Role Alignment: strengths, missing context, transferable skill opportunities, and honest wording suggestions.

## Guardrail Checklist

- No auto-rejection.
- No final hiring decisions.
- No candidate ranking solely by AI output.
- No protected class data or protected characteristic inference.
- No punitive AI-use labels.
- No facial analysis, webcam surveillance, typing biometrics, emotional analysis, personality pseudoscience, or socioeconomic assumptions.
- No "culture fit"; use work environment alignment.
- Every signal includes evidence, freshness, confidence, and source.
- Every score allows human review.
- Clarification is recommended before deprioritization.
- Recruiter outreach is editable before sending by default.
- Candidate-facing automation discloses AI-assisted workflows.
- Resume suggestions never fabricate skills, employers, metrics, ownership, or seniority.
- AI prompts separate evidence from assumptions and recommend human review.
- Audit logs capture AI outputs, edits, sends, candidate responses, score changes, and source data.

## MVP Build Sequence

1. Bootstrap Next.js, TypeScript, Tailwind, Prisma, Zod, and app shell.
2. Define domain types, Prisma schema, validation schemas, guardrails, and mock data.
3. Implement scoring engine with recency weighting, confidence, explanations, and unit-testable functions.
4. Build reusable dashboard, explanation, radar, timeline, composer, and audit components.
5. Build recruiter portal screens: dashboard, candidate detail, clarification queue, outreach composer, process health, employer intent, audit, and integrations.
6. Build candidate portal screens: job trust, employer intent, resume alignment, application readiness, preferences, AI writing transparency, tracker, and interview readiness.
7. Add mock integration adapters for ATS, job boards, scheduling, CRM, communication, and verification.
8. Add audit logging for AI-generated outreach and score refresh events.
9. Add tests for scoring functions and guardrail language checks.
10. Run lint/build checks and tighten types.
