"use client";

import { useState } from "react";

import { WalletConnectButton } from "@/features/web3";

import type { DashboardSectionId } from "../types/dashboard.types";
import { CefiInsightsPanel } from "./CefiInsightsPanel";
import { ContributionAnalytics } from "./ContributionAnalytics";
import { DashboardShell } from "./DashboardShell";
import { ImportantNotifications } from "./ImportantNotifications";
import { OnChainTreasuryPanel } from "./OnChainTreasuryPanel";
import { UserContributionsTable } from "./UserContributionsTable";

/**
 * Main white-primary dashboard composition using a left sidebar,
 * a 2x2 analytics bento grid paired with a tall right-hand CeFi panel,
 * and a full-width user contributions table underneath.
 */
export function DashboardView() {
  const [activeSection, setActiveSection] =
    useState<DashboardSectionId | null>(null);

  function handleSelectSection(sectionId: DashboardSectionId) {
    setActiveSection(sectionId);
    const target = document.getElementById(sectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }

  return (
    <DashboardShell
      activeSection={activeSection}
      onSelectSection={handleSelectSection}
    >
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col justify-between gap-3 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-medium tracking-wider text-neutral-500 uppercase">
              Treasury Overview
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
              Contributions &amp; CeFi Governance
            </h1>
            <p className="mt-1 text-sm text-neutral-600">
              Track member contributions in PHP, monitor channel distribution,
              and review centralized finance safeguards.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <WalletConnectButton variant="desktop" surface="light" />
            <ImportantNotifications
              onSelectCefi={() => handleSelectSection("cefi-insights")}
            />
            <span className="inline-flex w-fit items-center rounded-lg border border-neutral-200 bg-white px-3 py-1.5 font-mono text-xs font-medium text-neutral-700 shadow-2xs">
              Sample Mock Data · PHP (₱)
            </span>
          </div>
        </div>

        {/* Asymmetric Bento Grid: Left 2x2 Analytics + Right Tall CeFi Panel */}
        <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[1.65fr_1fr]">
          <ContributionAnalytics
            isHighlighted={activeSection === "analytics"}
          />
          <CefiInsightsPanel
            isHighlighted={activeSection === "cefi-insights"}
          />
        </div>

        {/* Live Sui Move On-Chain Ledger & Transparency Events */}
        <OnChainTreasuryPanel isHighlighted={activeSection === "on-chain"} />

        {/* Full-Width User Contributions Ledger */}
        <UserContributionsTable
          isHighlighted={activeSection === "contributions"}
        />
      </div>
    </DashboardShell>
  );
}
