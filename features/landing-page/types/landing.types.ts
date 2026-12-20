/**
 * Navigation anchor link definition for the landing page header.
 */
export interface NavItem {
  label: string;
  href: string;
}

/**
 * Metric highlight item shown in the prototype summary strip.
 */
export interface MetricItem {
  value: string;
  label: string;
  detail: string;
}

/**
 * Capability / pillar placeholder card shown in the features grid.
 */
export interface FeatureItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  icon: "ledger" | "shield" | "layers" | "activity";
}

/**
 * Sequential workflow step shown in the "How It Works" section.
 */
export interface WorkflowStep {
  stepNumber: string;
  title: string;
  description: string;
}

/**
 * Link column definition for the landing page footer.
 */
export interface FooterColumn {
  heading: string;
  links: NavItem[];
}
