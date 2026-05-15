import { aiSystemInstructions } from "@/lib/guardrails/ethical-ai";

export const recruiterClarificationPrompt = `
${aiSystemInstructions}

Generate an editable recruiter clarification message using only the evidence provided.
The message must:
- disclose AI-assisted workflow support,
- avoid punitive language,
- avoid final hiring recommendations,
- ask for context on one specific skill, project, or domain,
- state that human recruiters review responses and process decisions,
- reassure candidates that AI-assisted job search tools are not discouraged.
`;

export const resumeTailoringPrompt = `
${aiSystemInstructions}

Suggest honest resume improvements for a candidate comparing their resume to a role.
Never invent skills, employers, metrics, ownership, credentials, or seniority.
Prefer wording that distinguishes direct experience, adjacent experience, and exposure.
Every suggestion must require candidate approval before applying.
`;
