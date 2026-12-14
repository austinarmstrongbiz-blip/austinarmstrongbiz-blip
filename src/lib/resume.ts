/**
 * Resume content and rules shared by the /resume page and the /resume/pdf
 * download, so the two can't drift apart.
 */

import type { getCVEntries } from "./notion";

export type CVEntry = Awaited<ReturnType<typeof getCVEntries>>[number];

export const RESUME_PDF_PATH = "/resume/pdf";
export const RESUME_PDF_FILENAME = "Austin-Armstrong-Resume.pdf";

export const intro =
  "I’ve managed IT budgets up to $400M at health systems. Now I also run revenue at Autonomi, where I’ve closed enterprise AI contracts and built the outbound team.";

export const contact = {
  email: "austin@austin-armstrong.me",
  linkedinUrl: "https://www.linkedin.com/in/austin-armstrong20/",
  linkedinLabel: "linkedin.com/in/austin-armstrong20",
  availability: "Open to enterprise partnerships & advisory roles",
};

// Shown when Notion has no Education rows.
export const educationFallback = {
  role: "Triple Major: Entrepreneurship, Finance, and Marketing",
  organization: "Gannon University",
};

export const competencies = [
  {
    group: "Revenue",
    skills: [
      "Enterprise Relationship Management",
      "Consultative Selling",
      "Go-to-Market Strategy",
      "Account Management",
      "RFI/RFP Writing",
      "Contract Negotiation",
    ],
  },
  {
    group: "Finance",
    skills: [
      "IT Financial Management",
      "Financial Forecasting",
      "Cost Optimization",
      "Variance Analysis",
      "GAAP Compliance",
      "Executive Dashboards",
      "Capital Planning",
      "Financial Reporting",
    ],
  },
  {
    group: "AI & Operations",
    skills: [
      "AI / LLMs",
      "AI Positioning & Messaging",
      "Process Automation",
      "RPA",
      "Data Migration",
      "Cross-Functional Stakeholder Alignment",
      "Long-Form Writing",
    ],
  },
  {
    group: "Tools",
    skills: ["ApptioOne", "Power BI", "HubSpot", "Apollo.io", "LinkedIn Sales Navigator", "SQL"],
  },
];

export function formatPeriod(
  startDate: string | null,
  endDate: string | null,
  current: boolean,
): string {
  const fmt = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", timeZone: "UTC" });
  const s = startDate ? fmt(startDate) : "";
  if (current) return s ? `${s} — Present` : "Present";
  const e = endDate ? fmt(endDate) : "";
  return s && e ? `${s} — ${e}` : s || e;
}

// The result a skimming reader should catch: money, a percent, a multiple, or a big count.
const RESULT = /\$[\d,.]*\d[BMK]?\+?|\d[\d,.]*%|\d+(?:-\d+)?x\b|\b\d{1,3}(?:,\d{3})+\b/;

/** Split a bullet around its first result, so it can be bolded. Null when there is none. */
export function splitResult(
  text: string,
): { before: string; result: string; after: string } | null {
  const match = text.match(RESULT);
  if (!match || match.index === undefined) return null;
  return {
    before: text.slice(0, match.index),
    result: match[0],
    after: text.slice(match.index + match[0].length),
  };
}

export const isJaba = (organization: string) => /jaba/i.test(organization);

/** Jaba's only figure is a seed target that never closed, so its bullets stay unbolded. */
export const boldsResults = (organization: string) => !isJaba(organization);

export const bulletsOf = (description: string) =>
  description ? description.split("\n").filter(Boolean) : [];

function workRank(role: string, organization: string) {
  if (/chief revenue officer/i.test(role)) return 0;
  if (isJaba(organization)) return 2;
  return 1;
}

/** Split CV rows into sections, with Chief Revenue Officer pinned first and Jaba last. */
export function groupEntries(entries: CVEntry[]) {
  const work = entries.filter((e) => e.type === "Work");
  // Stable sort keeps the rest in Notion's date order.
  work.sort((a, b) => workRank(a.role, a.organization) - workRank(b.role, b.organization));
  return {
    work,
    education: entries.filter((e) => e.type === "Education"),
    awards: entries.filter((e) => e.type === "Award"),
    projects: entries.filter((e) => e.type === "Project" || e.type === "Volunteer"),
  };
}

export type ResumeGroups = ReturnType<typeof groupEntries>;
