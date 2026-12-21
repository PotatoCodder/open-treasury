import type { Metadata } from "next";

import { DashboardView } from "@/features/dashboard";

export const metadata: Metadata = {
  title: "Dashboard — OpenTreasury",
  description:
    "Contribution analytics, user contribution ledger, and centralized finance governance insights.",
};

/**
 * Dashboard route (/dashboard).
 */
export default function DashboardPage() {
  return <DashboardView />;
}
