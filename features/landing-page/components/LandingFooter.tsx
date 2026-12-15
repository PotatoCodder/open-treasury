import Link from "next/link";

import { FOOTER_COLUMNS } from "../data/placeholderContent";

/**
 * Prototype footer for the `/landing` route.
 * Uses deep navy surfaces with high-contrast white typography.
 */
export function LandingFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0c1322] text-white">
      <div className="w-full px-6 py-14 sm:px-10 sm:py-16 lg:px-14">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          {/* Brand column */}
          <div className="flex flex-col gap-3">
            <Link
              href="/landing"
              className="w-fit text-lg font-bold tracking-tight text-white"
            >
              OpenTreasury
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-white/65">
              Placeholder footer statement describing OpenTreasury&apos;s mission
              and prototype status.
            </p>
          </div>

          {/* Link columns */}
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.heading} className="flex flex-col gap-3">
              <h3 className="text-xs font-semibold tracking-wider text-white uppercase">
                {column.heading}
              </h3>
              <ul className="flex flex-col gap-2.5">
                {column.links.map((link) => {
                  const isHashLink = link.href.startsWith("#");
                  return (
                    <li key={link.label}>
                      {isHashLink ? (
                        <a
                          href={link.href}
                          className="text-sm text-white/65 transition-colors hover:text-white"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          href={link.href}
                          className="text-sm text-white/65 transition-colors hover:text-white"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row sm:items-center">
          <p>&copy; 2026 OpenTreasury. Prototype build.</p>
          <p className="font-mono">Placeholder legal &amp; notice statement</p>
        </div>
      </div>
    </footer>
  );
}
