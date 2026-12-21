"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

import { WalletConnectButton } from "@/features/web3";

import { LANDING_NAV_ITEMS } from "../data/placeholderContent";

/**
 * Sticky top navigation bar for the `/landing` prototype.
 * Transitions to a compact frosted navy bar once the user scrolls past the top of the page.
 */
export function LandingHeader() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 24);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        isScrolled || mobileMenuOpen
          ? "border-b border-white/10 bg-[#111B2E]/95 py-3 shadow-sm backdrop-blur-md"
          : "border-b border-transparent bg-transparent py-5"
      }`}
    >
      <div className="flex w-full items-center justify-between px-6 sm:px-10 lg:px-14">
        {/* Brand lockup */}
        <Link
          href="/landing"
          className="flex items-center gap-2.5 text-white focus:outline-none"
        >
          <span className="text-lg font-bold tracking-tight text-white sm:text-xl">
            OpenTreasury
          </span>
          <span className="rounded border border-white/20 px-1.5 py-0.5 font-mono text-[10px] tracking-wider text-white/75 uppercase">
            Prototype
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Landing navigation" className="hidden items-center gap-7 md:flex">
          {LANDING_NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-white/75 transition-colors hover:text-white"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Desktop wallet & auth actions */}
        <div className="hidden items-center gap-2.5 md:flex">
          <WalletConnectButton variant="desktop" />
          <Link
            href="/login"
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 text-white transition-colors hover:bg-white/10 md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#111B2E] px-5 pt-4 pb-6 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {LANDING_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
            <WalletConnectButton
              variant="mobile"
              onAction={() => setMobileMenuOpen(false)}
            />
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-lg border border-white/20 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-11 items-center justify-center rounded-lg bg-white text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
