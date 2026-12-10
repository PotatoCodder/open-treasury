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
    <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr] lg:grid-cols-[1fr_560px] lg:grid-rows-1 xl:grid-cols-[1fr_640px]">
      {/* Left hero panel: space for theme toggle, greeting, and background animation */}
      <section
        aria-label="Brand showcase"
        className="relative flex min-h-32 flex-col justify-between overflow-hidden border-b border-slate-200/20 bg-[#111B2E] px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-6 text-white dark:border-slate-800 dark:bg-[#0c1322] sm:min-h-44 sm:p-8 lg:min-h-dvh lg:border-r lg:border-b-0 lg:p-14"
      >
        <BlockchainBg />

        {/* Top slot reserved for the theme toggle; bottom spacer keeps the greeting vertically centered */}
        <div className="relative z-10" />

        <div className="relative z-10 my-auto">
          <HeroGreeting />
        </div>

        <div className="relative z-10" />
      </section>

      <main className="flex flex-1 items-start justify-center bg-neutral-50 px-5 pt-7 pb-[max(2rem,env(safe-area-inset-bottom))] text-neutral-950 dark:bg-[#0a0a0a] dark:text-neutral-50 sm:items-center sm:p-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
