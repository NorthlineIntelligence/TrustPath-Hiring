import type { IntegrationAdapter } from "@/types/domain";

export type IntegrationAdapterContract = {
  adapter: IntegrationAdapter;
  syncCandidates: () => Promise<void>;
  syncJobs: () => Promise<void>;
  syncEvents: () => Promise<void>;
};

export const integrationAdapters: IntegrationAdapter[] = [
  {
    id: "greenhouse",
    provider: "Greenhouse",
    kind: "ATS",
    status: "Mocked",
    capabilities: ["Jobs", "Candidates", "Applications", "Stage changes", "Webhooks"]
  },
  {
    id: "lever",
    provider: "Lever",
    kind: "ATS",
    status: "Mocked",
    capabilities: ["Opportunities", "Postings", "Notes", "Interview events"]
  },
  {
    id: "workday",
    provider: "Workday",
    kind: "ATS",
    status: "Planned",
    capabilities: ["Requisitions", "Candidates", "Process status"]
  },
  {
    id: "ashby",
    provider: "Ashby",
    kind: "ATS",
    status: "Mocked",
    capabilities: ["Candidates", "Applications", "Interviews", "Feedback"]
  },
  {
    id: "linkedin",
    provider: "LinkedIn",
    kind: "Job board",
    status: "Ready to configure",
    capabilities: ["Job views", "Apply starts", "Profile consistency where allowed"]
  },
  {
    id: "calendly",
    provider: "Calendly",
    kind: "Scheduling",
    status: "Mocked",
    capabilities: ["Scheduling responsiveness", "Interview attendance", "Reschedules"]
  },
  {
    id: "gmail",
    provider: "Gmail/Outlook",
    kind: "Communication",
    status: "Ready to configure",
    capabilities: ["Outreach timestamps", "Candidate replies", "Follow-up consistency"]
  },
  {
    id: "verification",
    provider: "Verification Services",
    kind: "Verification",
    status: "Mocked",
    capabilities: ["Email verification", "Phone verification", "Credential checks where applicable"]
  }
];
