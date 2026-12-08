import type { ReactNode } from "react";

import { BlockchainBg } from "./BlockchainBg";
import { HeroGreeting } from "./HeroGreeting";

interface AuthSplitLayoutProps {
  children: ReactNode;
}

/**
 * Split-screen layout shell for authentication pages (the hero panel + form panel).
 */
export function AuthSplitLayout({ children }: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[1fr_560px] xl:grid-cols-[1fr_640px]">
      {/* Left hero panel: space for theme toggle, greeting, and background animation */}
      <section
        aria-label="Brand showcase"
        className="relative flex min-h-48 flex-col justify-between overflow-hidden border-b border-slate-200/20 bg-[#111B2E] p-8 text-white dark:border-slate-800 dark:bg-[#0c1322] lg:min-h-screen lg:border-r lg:border-b-0 lg:p-14"
      >
        <BlockchainBg />

        {/* Top slot reserved for the Light/Dark theme toggle */}
        <div className="relative z-10" />

        {/* Centered hero greeting */}
        <div className="relative z-10 my-auto">
          <HeroGreeting />
        </div>

        {/* Bottom balance spacer */}
        <div className="relative z-10" />
      </section>

      {/* Right form panel */}
      <main className="flex flex-1 items-center justify-center bg-neutral-50 p-6 text-neutral-950 dark:bg-[#0a0a0a] dark:text-neutral-50 sm:p-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
