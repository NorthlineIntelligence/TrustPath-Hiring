import type { ApplicationResumeAttachment } from "@/types/domain";

/** Mock ATS sync: one resume extract per `CandidateReviewRow.id`, aligned with evidence + capability narratives. */
export const mockApplicationResumesByReviewRowId: Record<string, ApplicationResumeAttachment> = {
  "review-sam": {
    fileName: "samira_patel_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-14T13:12:00.000Z",
    contentPlainText: `SAMIRA PATEL — Denver, CO • samira.patel@example.com

HEADLINE
Senior Product Operations Manager | analytics governance, rollout, cross-functional planning

SUMMARY
Eight years in B2B SaaS product operations owning planning cadences, analytics workflow changes, and rollout governance. Comfortable owning operating reviews with PM, data, CS, and finance; materials include named systems, timelines, and decision ownership.

RECENT — Northwind Analytics (2021–present)
• Led quarterly planning operating model for product org (~45 ICs): intake scoring, roadmap forums, KPI rollups consumed by executives.
• Owned analytics governance RACI covering event schemas, dashboards, and “source of truth” metric definitions adopted by BI and PMM.
• Drove rollout of self-serve research pipeline; reduced backlog handoffs from product to analytics by structuring SLAs and review forums.
• Embedded with data platform team on deprecation of legacy reporting tooling; clarified ownership for customer-facing SLA metrics.

PRIOR — Riverstone Systems — Product Ops Lead (2017–2021)
• Built cross-functional rollout playbooks from pilot to GA; standardized post-launch retrospective template.
• Supported enterprise renewals narrative with repeatable evidence packs (usage, workflows, escalation paths).

TOOLS & CONTEXT
Snowflake concepts, Segment-style event thinking, spreadsheet modeling, FigJam workflows, SOC2-aligned change notes.

REFERENCES CONTEXT
Peers and HM listed in application history; chronology aligns with verified employment dates pulled from ATS.`
  },
  "review-olivia": {
    fileName: "olivia_martinez_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-13T18:08:00.000Z",
    contentPlainText: `OLIVIA MARTINEZ — Austin, TX • olivia.martinez@example.com

HEADLINE
Product Operations Lead | analytics cadences, experimentation support, stakeholder synthesis

SUMMARY
Product operations professional with unusually clear examples of roadmap ritual design, stakeholder communication, and support for experimentation programs. Detail is strongest on rituals and facilitation; deepest enterprise data governance footprint is summarized at a high level and may benefit from one clarifying conversation.

RECENT — Helio Commerce (2020–present)
• Co-owned operating cadences supporting PM/analytics partnership: prioritized intake, weekly triage rituals, rollout checklists reused across pods.
• Partnered with lifecycle and growth pods on experimentation handoffs — defined inputs for test design summaries and post-readouts (focus on clarity, less on raw statistical ownership).
• Helped socialize “definition of ready” artifacts for roadmap items tied to ambiguous enterprise deals (clear narrative tone in writing samples submitted with application).

PROJECTS HIGHLIGHTED IN APPLICATION
• Customer migration playbook: articulated communication matrix and weekly sync structure; cites cross-functional facilitation as personal ownership slice.
• “Analytics workflow uplift” narrative names collaboration with data stakeholders; explicit personal ownership boundaries on governance changes are abbreviated on resume.

TOOLS
Notion templates, spreadsheets, experimentation workflow references (specific tooling names appear in supplemental answers vs. condensed resume bullets).

ATS NOTE
Application narrative is more granular than condensed resume bullets on governance ownership — coherence between sources reads as tailoring, not fragmentation.`
  },
  "review-olivia-lifecycle": {
    fileName: "olivia_martinez_resume_lifecycle.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-12T08:50:00.000Z",
    contentPlainText: `OLIVIA MARTINEZ — Austin, TX • olivia.martinez@example.com
(Tailored excerpt for Lifecycle Marketing Manager — GH-1182 submission)

POSITIONING FOR THIS REQ
Messaging emphasizes lifecycle experimentation, segmentation inputs, campaign collaboration, and readouts — aligned with Lifecycle Marketing responsibilities.

HIGHLIGHTS
• Partnered closely with Lifecycle Marketing squad on experiment readout forum: synthesized learnings into exec-facing one-pagers and campaign brief updates.
• Facilitated handoff rituals between experimentation pod and downstream campaign execution vendors; cites explicit artifacts (experiment brief outlines, rollout notes).
• Documented repeatable template for translating segment hypotheses into phased campaign tests; references two named initiatives with timelines and KPI language.

APPLICATION ADDENDUM (submitted alongside resume)
Adds concrete examples connecting product operating discipline to lifecycle velocity: faster iteration loops, clarified ownership boundaries between PMM and ops. Chronology aligns with resume.

GOVERNANCE / DATA DEPTH NOTE
Compared to lifecycle-specific peers, deepest enterprise data governance exposition remains lighter — offset by strong facilitation and experimentation-adjacent evidence for this posting.`
  },
  "review-jordan": {
    fileName: "jordan_lee_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-10T16:08:00.000Z",
    contentPlainText: `JORDAN LEE — Seattle, WA • jordan.lee@example.com

HEADLINE
Customer research / insights operator transitioning toward product operations

SUMMARY
Background in customer insights programs, research operations, workshop facilitation. Application frames a deliberate pivot toward product operations rhythms after restructuring; transferable strengths appear in facilitation and structured synthesis — product operating ownership examples are credible but thinner than longtime PMO / product ops natives.

RECENT — Arcadia Mobility — Insights Operations Specialist (2021–2026)
• Managed research logistics for mixed-methods studies: recruiter coordination, incentive compliance, consolidated insight packets for PM pods.
• Built lightweight insight repository structure and cadence summaries consumed in leadership reviews.

PIVOT NARRATIVE
• Explained layoff context transparently with dates aligning to ATS-linked employment timeline.
• States interest in repeatable planning rituals similar to roadmap forums; cites shadowing/supporting product ops teammate on prioritization spreadsheets.

GAP FOR THIS REQ
Bullets referencing product operating artifacts (tiered intake, analytics workflow ownership) rely more on partnering language than singular end-to-end ownership — fits “clarification recommended” framing for product ops recruiters.`
  },
  "review-morgan": {
    fileName: "morgan_rivera_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-09T11:52:00.000Z",
    contentPlainText: `MORGAN RIVERA — Phoenix, AZ • morgan.rivera@example.com

HEADLINE
Operations / enablement leader | documentation, stakeholder training, ambiguity navigation

SUMMARY
Non-traditional path emphasizing internal enablement and complex stakeholder environments. Artifact-forward portfolio references are consistent with transferable product operations patterns; explicit software-product operating ownership is summarized broadly.

HIGHLIGHTS
• Led enablement rollout for ERP-adjacent process change impacting multiple business units — cites RACI drafts, training curricula, escalation trees.
• Created documentation portals adopted by supervisors for recurring operating reviews (“runbooks” terminology).

APPLICATION SUPPLEMENT
Includes portfolio links referenced in recruiter notes — layout is coherent though product-specific artifacts are annotated as analogous rather than SaaS-identical.

CLARIFIERS REQUESTED BY MODEL (material, not punitive)
Resume uses interpretable language that benefits from recruiter translation to product-scope ownership before comparing to SaaS roadmap rituals.`
  },
  "review-taylor": {
    fileName: "taylor_nguyen_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-07T17:50:00.000Z",
    contentPlainText: `TAYLOR NGUYEN — Remote (US) • taylor.nguyen@example.com

HEADLINE
Program manager | selective product operations overlap

SUMMARY
Program/project delivery background with some exposure to stakeholder forums and phased delivery. Signals are mixed: credible program discipline, weaker depth on analytics governance specifics or sustained product roadmap partnership.

RECENT
• Lead cross-functional workstreams implementing internal tooling releases; RACI spreadsheets and RAID logs referenced briefly.
• Mentions facilitation of stakeholder status meetings tied to rollout readiness.

MATCH FRAMING
Resume reads earnest but incomplete for scoped product ops — fewer named metrics, narrower evidence of ambiguity navigation at product scale. Fits “additional signals needed” recruiter pathway without implying negative motive.`
  },
  "review-alex": {
    fileName: "alex_brooks_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-03T15:22:00.000Z",
    contentPlainText: `ALEX BROOKS — Portland, OR • alex.brooks@example.com

HEADLINE
Operations generalist — seeking clearer product operations scope narrative

PROFILE
General operations experience with abbreviated detail on tooling, timelines, ownership splits. ATS flags limited contextual anchors for recruiter-led discovery.

WORK HISTORY (condensed listing)
Regional logistics coordinator (2019–present) — cites vendor coordination and weekly reporting summaries.

APPLICATION NOTE
Brief cover note expresses interest without concrete product operations artifacts cited in materials — recruiter clarification can surface transferable evidence fairly if available.`
  },
  "review-priya": {
    fileName: "priya_shah_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-14T12:03:00.000Z",
    contentPlainText: `PRIYA SHAH — Chicago, IL • priya.shah@example.com

HEADLINE
Lifecycle Marketing Manager | segmentation, experimentation, B2B activation

SUMMARY
Eight years lifecycle and growth roles with unusually specific examples across segmentation hypotheses, phased campaign tests, attribution caveats stated responsibly, and cross-functional facilitation with lifecycle, analytics, revenue, and occasional product partners.

RECENT — Lumen Threads (2019–present)
• Owned lifecycle experimentation backlog for SMB + mid-market tiers; cites named templates for experiment hypotheses, rollout calendar, QA checks.
• Co-led quarterly segment refresh with Snowflake-derived traits and governance review with RevOps (“model card” adjunct noted in appendix).
• Documented repeatable handoff checklist between campaign execution vendors and BI for pacing vs. pacing guardrails narrative.

TOOLS
Marketing automation familiarity described with concrete integrations; cites consent policy collaboration with legal briefly.

MATCH TO ROLE
Resume + application align strongly with Lifecycle Marketing JD focus on disciplined experimentation narratives without leaderboard-style “effort judging.” Chronology coherence supports verification cues.`
  },
  "review-eli": {
    fileName: "eli_thompson_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-11T18:31:00.000Z",
    contentPlainText: `ELI THOMPSON — Remote • eli.thompson@example.com

HEADLINE
Growth generalist adjacent to lifecycle and customer messaging

SUMMARY
Adjacent growth ops / campaign operations experience with transferable customer messaging instincts. Ownership boundaries on experimentation vs. delegated analytics support summarized at high level — fits potential-match framing contingent on recruiter clarification.

RECENT
• Executed drip campaigns coordinating with outsourced creative; references QA checklists for audience assignment errors.
• Contributed summaries for leadership readouts emphasizing campaign metrics with caveats on attribution limitations.

APPLICATION NARRATIVE
Writes clearly about transferable skills; cites examples that look authentic but thinner on tooling depth consistent with ATS notes.

CLARIFY
Segmentation tooling depth, experimentation ownership breadth, stakeholder density at B2B scale.`
  },
  "review-nadia": {
    fileName: "nadia_brooks_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-09T14:00:00.000Z",
    contentPlainText: `NADIA BROOKS — Milwaukee, WI • nadia.brooks@example.com

HEADLINE
Email marketing specialist transitioning toward fuller lifecycle ownership

SUMMARY
Strong tactical email operations familiarity; B2B lifecycle strategy and experimentation narratives appear introductory relative to managerial lifecycle scope in JD — matches “additional signals needed” recruiter posture.

HIGHLIGHTS
• Campaign calendar execution, QA, audience list hygiene summaries.
• Light collaboration with BI on pacing dashboards — described collaboratively without deep ownership exposition.

MATCH FRAMING
Resume materials are orderly and internally consistent — limitation is specificity for segmentation strategy and experimentation design rather than coherence problems.`
  },
  "review-chen": {
    fileName: "chen_wei_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-14T10:09:00.000Z",
    contentPlainText: `CHEN WEI — San Jose, CA • chen.wei@example.com

HEADLINE
Senior Data Platform Engineer | governance, orchestration, observability

SUMMARY
Twelve years data platform/infrastructure roles with unusually concrete ownership citations: service SLO narratives, lineage discussions, deprecation programs, operational review habits. Materials match strong verification cues.

RECENT — Stratus Data Co. (2020–present)
• Owned shared ingestion services team on-call rotations; cites incident retrospective patterns and KPIs executives track.
• Co-authored governance workflows for curated datasets bridging product analytics consumption and lineage expectations.
• Partnered with security/compliance reviewers on PHI-like adjacent controls (hypothetical phrasing aligns with sanitized sample).

TOOLS
Listed with versions and patterns (orchestration, observability stacks) reflecting hands-on realism.

MATCH
Direct platform ownership alignment for Senior Data Platform Engineer req; minimal ambiguity relative to peer applications.`
  },
  "review-aisha": {
    fileName: "aisha_coleman_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-12T15:00:00.000Z",
    contentPlainText: `AISHA COLEMAN — Atlanta, GA • aisha.coleman@example.com

HEADLINE
Analytics engineer moving toward platform & governance systems

SUMMARY
Analytics engineering depth is credible: transformation layers, testing patterns, collaboration with analyst consumers. Platform service ownership with production scale / incident authority is implied in places but not consistently explicit — matches potential-match / clarification framing.

RECENT
• Built curated datasets supporting product squads; references dbt-style testing language and PR review habits.
• Mentions on-call shadowing for pipeline failures but resume uses shared rotation language.

CLARIFY
Distinction between analytics pipeline ownership vs. shared platform on-call authority; scale of production services owned end-to-end.`
  },
  "review-mira": {
    fileName: "mira_hassan_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-14T15:40:00.000Z",
    contentPlainText: `MIRA HASSAN — Boston, MA • mira.hassan@example.com

HEADLINE
AI advisory consultant | executive workshops, enterprise enablement

SUMMARY
Client-facing AI advisory experience with executive workshop delivery, adoption measurement framing, stakeholder translation work. Fits relevant-match band for overstuffed strategist JD due to plausible technical-discovery boundary questions — not contradictory materials.

HIGHLIGHTS
• Facilitated multi-week advisory pilots with CTO / COO workshop series; appendix references anonymized client outcomes summaries.
• Coordinated internal SMEs for technical feasibility sections while owning narrative scaffolding and adoption metrics storytelling.

GAP VS JD
Executive narrative strongest; granular technical discovery ownership split needs HM calibration — recruiter notes align with surfaced clarification prompts. Chronology coherence supports evidence trust framing.`
  },
  "review-daniel": {
    fileName: "daniel_kim_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-13T20:10:00.000Z",
    contentPlainText: `DANIEL KIM — New York, NY • daniel.kim@example.com

HEADLINE
Transformation program lead | AI adoption & change initiatives

SUMMARY
Program governance and change narratives are substantive; cites steering committees and adoption KPIs referenced in appendix. Alignment is potential-match contingent on unpacking personal depth in technical discovery vs facilitation packaging.

HIGHLIGHTS
• Led rollout of enablement curricula tied to regulated enterprise AI pilots.
• Produced exec communications summarizing phased adoption outcomes with honest caveats on measurement noise.

TECHNICAL DEPTH CONTEXT
Technical AI fluency section mixes workshop facilitation with hands-on proof-of-concepts — recruiter clarification can separate signal safely. Materials still read mixed rather than thin.`
  },
  "review-rosa": {
    fileName: "rosa_alvarez_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-12T11:02:00.000Z",
    contentPlainText: `ROSA ALVAREZ — San Diego, CA • rosa.alvarez@example.com

HEADLINE
Operations enablement leader | workflows, training adoption

SUMMARY
Enablement and workflow redesign narratives are orderly and internally consistent — adjacency framing for overstuffed strategist JD aligns with appendix notes: strategy ownership evidence limited relative to credible training rollout leadership.

HIGHLIGHTS
• Launched repeatable training curricula with metrics on completion and supervisor endorsements (named formats).
• Redesigned process documentation portals improving internal search success per internal survey excerpts.

GAP VS SAMPLE JD
Executive AI advisory and technical discovery exposures summarized lightly — recruiter-context exploration recommended vs. disqualification implication.`
  },
  "review-ibrahim": {
    fileName: "ibrahim_noor_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-11T17:10:00.000Z",
    contentPlainText: `IBRAHIM NOOR — Minneapolis, MN • ibrahim.noor@example.com

HEADLINE
Product strategist | internal enablement & AI product research angles

SUMMARY
Adjacent strategy narratives with plausible internal enablement experience; broader enterprise consulting / change leadership depth cited at summary level consistent with recruiter “keep warm / clarify scope” cues.

APPLICATION SUPPLEMENT
Attempts honest mapping between product research facilitation and strategist JD ambiguity — coherence reads general rather than deceptive.

CLARIFY
Enterprise advisory scale, measurable transformation ownership anchors, boundaries between narrative packaging vs sustained delivery ownership.`
  },
  "review-jules": {
    fileName: "jules_bennett_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-10T19:30:00.000Z",
    contentPlainText: `JULES BENNETT — Remote (US) • jules.bennett@example.com

HEADLINE
Learning & development specialist emerging into AI-related enablement

SUMMARY
Relevant facilitation background expressed with early AI enablement curiosity; strategist JD expectations likely exceed materially evidenced breadth — recruiter discovery pathway vs. leaderboard assumption.

HIGHLIGHTS
• Designed blended learning curricula for geographically distributed cohorts — credible artifact references.
• AI topics limited to exploratory workshops with transparent scope caveats listed in appendix.

MATCH FRAMING
Limited contextual anchors flagged respectfully — resume tone aligns with ATS "thin but consistent" interpretations.`
  },
  "review-blake": {
    fileName: "blake_kessler_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-07T09:38:00.000Z",
    contentPlainText: `BLAKE KESSLER — Tampa, FL • blake.kessler@example.com

HEADLINE
Senior Product Ops Strategist | cross-functional synergy, OKRs, digital transformation

SUMMARY
Results-driven ops leader bridging stakeholders across product, CX, analytics, executives. Adept roadmap rituals, synergy workshops, KPI acceleration. Comfortable ambiguous matrix orgs.

EXPERIENCE (condensed timeline — overlapping roles described as concurrent consulting)
Aug 2023–Feb 2025 — Product Operations Consultant (fractional — multiple clients undisclosed)
• Drove stakeholder alignment rituals; aligned KPIs cross-functionally; owned executive update cadences.

Jan 2022–Jun 2024 — Operations Associate — Harborfront Retail Collective
Overlap note: overlaps prior role per candidate explanation "evening fractional work."
• Liaised departments; flagged issues; summarized weekly KPI trends for leadership Slack.

COVER LETTER (snippet)
"I'm passionate about synergy and stakeholder velocity and believe my ops DNA maps to roadmap forums..."
(Generic job board template; placeholders for employer name unresolved in ATS OCR.)

ATS FLAGS (mock verifier)
Employer stubs light; overlapping dates surfaced in parser — recruiter validation recommended before crediting breadth.`
  },
  "review-remy": {
    fileName: "remy_vogel_resume.pdf",
    provider: "Greenhouse attachment",
    lastSyncedFromAtsAt: "2026-05-06T21:02:00.000Z",
    contentPlainText: `REMY VOGEL — Columbus, OH • remy.vogel@example.com

HEADLINE
Operations & logistics | Growth-hacker hustle | open to lifecycle-adjacent growth roles

SUMMARY
Hands-on supervisor with hustle mindset pivoting toward marketing growth and lifecycle ecosystems. Excited about campaigns, KPIs, and scale.

RECENT — Great Lakes Freight Co — Shipping Supervisor (2019–present)
• Supervised outbound dock team; coached safety; coordinated carrier pickups.
• "Led initiative to reduce carton mislabels" — no percentages listed.

PRIOR — BigBox Retail — Stock lead (two-year stint summarized without months)

APPLICATION ANSWERS (lifecycle manager req)
"Leveraged operational excellence to unblock velocity for internal customers..."
No mention of segmentation, experiments, tooling, QA, attribution, lifecycle stages, or B2B context.

MATCH NOTE
Résumé plausibly supports logistics supervision; managerial B2B lifecycle marketing ownership is asserted without corroborating project detail — mock sparse operational detail / clarification-first dossier for recruiter demos.`
  }
};

export function getMockApplicationResume(reviewRowId: string): ApplicationResumeAttachment | undefined {
  return mockApplicationResumesByReviewRowId[reviewRowId];
}
