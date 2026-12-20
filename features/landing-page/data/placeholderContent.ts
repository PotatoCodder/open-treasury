import type {
  FeatureItem,
  FooterColumn,
  MetricItem,
  NavItem,
  WorkflowStep,
} from "../types/landing.types";

/**
 * Prototype placeholder content for the `/landing` page.
 * Replace these strings when final product messaging is ready.
 */
export const LANDING_NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "#overview" },
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Get Started", href: "#get-started" },
];

export const HERO_CONTENT = {
  badge: "Prototype Preview",
  headline: "Placeholder headline for OpenTreasury public ledger infrastructure.",
  subheadline:
    "Placeholder supporting statement explaining how OpenTreasury brings verifiable clarity, structured approvals, and real-time reporting into one unified workspace.",
  primaryCta: { label: "Get Started", href: "/signup" },
  secondaryCta: { label: "Log in", href: "/login" },
} as const;

export const METRIC_ITEMS: MetricItem[] = [
  {
    value: "00.0%",
    label: "Placeholder Uptime Metric",
    detail: "Short placeholder note for reliability or verification coverage.",
  },
  {
    value: "0,000+",
    label: "Placeholder Records Logged",
    detail: "Short placeholder note summarizing audited treasury entries.",
  },
  {
    value: "< 0.0s",
    label: "Placeholder Finality Time",
    detail: "Short placeholder note describing confirmation speed.",
  },
  {
    value: "24/7",
    label: "Placeholder Public Access",
    detail: "Short placeholder note covering open visibility and exports.",
  },
];

export const FEATURE_ITEMS: FeatureItem[] = [
  {
    id: "pillar-1",
    tag: "Pillar 01",
    title: "Placeholder Ledger Visibility",
    description:
      "Placeholder statement outlining how allocations, disbursements, and balances stay traceable across every reporting cycle.",
    icon: "ledger",
  },
  {
    id: "pillar-2",
    tag: "Pillar 02",
    title: "Placeholder Verification Controls",
    description:
      "Placeholder statement detailing multi-step validation, role accountability, and tamper-evident audit checkpoints.",
    icon: "shield",
  },
  {
    id: "pillar-3",
    tag: "Pillar 03",
    title: "Placeholder Modular Architecture",
    description:
      "Placeholder statement highlighting flexible modules designed to connect departments, reviewers, and public portals.",
    icon: "layers",
  },
  {
    id: "pillar-4",
    tag: "Pillar 04",
    title: "Placeholder Live Telemetry",
    description:
      "Placeholder statement describing automated status updates, anomaly alerts, and exportable summary statements.",
    icon: "activity",
  },
];

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    stepNumber: "01",
    title: "Placeholder Intake & Structuring",
    description:
      "Placeholder statement explaining how treasury entries and supporting records are submitted in a standardized format.",
  },
  {
    stepNumber: "02",
    title: "Placeholder Review & Verification",
    description:
      "Placeholder statement explaining how authorized signers validate entries before committing them to the ledger.",
  },
  {
    stepNumber: "03",
    title: "Placeholder Publishing & Reporting",
    description:
      "Placeholder statement explaining how verified updates become immediately inspectable for stakeholders and audits.",
  },
];

export const CLOSING_CTA_CONTENT = {
  eyebrow: "Prototype Call to Action",
  headline: "Placeholder closing statement inviting visitors to explore OpenTreasury.",
  description:
    "Placeholder sentence summarizing next steps for creating an account or signing in to the prototype workspace.",
  primaryCta: { label: "Create an account", href: "/signup" },
  secondaryCta: { label: "Sign in", href: "/login" },
} as const;

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    heading: "Platform",
    links: [
      { label: "Overview", href: "#overview" },
      { label: "Features", href: "#features" },
      { label: "How It Works", href: "#how-it-works" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Placeholder Docs", href: "#overview" },
      { label: "Placeholder Changelog", href: "#features" },
      { label: "Placeholder Status", href: "#how-it-works" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Sign up", href: "/signup" },
      { label: "Account Recovery", href: "/forgot-password" },
    ],
  },
];
