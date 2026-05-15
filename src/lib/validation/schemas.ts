import { z } from "zod";

export const clarificationResponseSchema = z.object({
  clarificationRequestId: z.string().min(1),
  responseBody: z.string().min(20, "Please provide enough context for human review.")
});

export const outreachMessageSchema = z.object({
  subject: z.string().min(3).max(120),
  body: z.string().min(50),
  aiDisclosureIncluded: z.literal(true, {
    error: "Candidate-facing automation must disclose AI-assisted workflows."
  })
});

export const resumeSuggestionApprovalSchema = z.object({
  suggestionId: z.string().min(1),
  approved: z.boolean(),
  editedText: z.string().optional()
});
