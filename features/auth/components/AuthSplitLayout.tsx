import type { ReactNode } from "react";

import { BlockchainBg } from "@/components/ui/BlockchainBg";
import { SplitTextReveal } from "@/components/ui/SplitTextReveal";

interface AuthSplitLayoutProps {
  children: ReactNode;
  /** Small eyebrow label shown above "OpenTreasury" on desktop (hidden on mobile). */
  eyebrow?: string;
}

/**
 * Split-screen layout shell for authentication pages (brand hero panel + form panel).
 * Shows only the "OpenTreasury" title in a compact top bar on mobile, and pairs it
 * with the optional `eyebrow` text on desktop (`lg+`), animated via `SplitTextReveal`.
 */
export function AuthSplitLayout({
  children,
  eyebrow = "Introducing",
}: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr] lg:grid-cols-[1fr_560px] lg:grid-rows-1 xl:grid-cols-[1fr_640px]">
      {/* Brand showcase panel: compact centered header on mobile, full split hero on desktop */}
      <section
        aria-label="Brand showcase"
        className="relative flex min-h-20 flex-col items-center justify-center overflow-hidden border-b border-slate-200/20 bg-[#111B2E] px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-5 text-center text-white dark:border-slate-800 dark:bg-[#0c1322] sm:min-h-24 lg:min-h-dvh lg:items-start lg:justify-between lg:border-r lg:border-b-0 lg:p-14 lg:text-left"
      >
        <BlockchainBg />

        {/* Desktop-only top/bottom spacers keep the hero lockup vertically centered */}
        <div className="relative z-10 hidden lg:block" />

        <div className="relative z-10 flex flex-col gap-1.5 lg:my-auto lg:gap-3">
          {eyebrow && (
            <p className="hidden font-medium tracking-wide text-white/80 lg:block lg:text-xl xl:text-2xl">
              <SplitTextReveal text={eyebrow} />
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-6xl xl:text-7xl">
            <SplitTextReveal text="OpenTreasury" delay={0.08} />
          </h1>
        </div>

        <div className="relative z-10 hidden lg:block" />
      </section>

      <main className="flex flex-1 items-start justify-center bg-neutral-50 px-5 pt-7 pb-[max(2rem,env(safe-area-inset-bottom))] text-neutral-950 dark:bg-[#0a0a0a] dark:text-neutral-50 sm:items-center sm:p-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
