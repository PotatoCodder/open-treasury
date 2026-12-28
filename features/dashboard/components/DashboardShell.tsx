"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Blocks,
  LogOut,
  Menu,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import { logoutUser } from "@/features/auth";

import type { DashboardSectionId } from "../types/dashboard.types";

interface DashboardShellProps {
  children: ReactNode;
  activeSection?: DashboardSectionId | null;
  onSelectSection?: (section: DashboardSectionId) => void;
}

const NAV_LINKS: {
  id: DashboardSectionId;
  label: string;
  href: string;
  icon: typeof BarChart3;
}[] = [
  { id: "analytics", label: "Analytics", href: "#analytics", icon: BarChart3 },
  {
    id: "on-chain",
    label: "On-Chain Ledger",
    href: "#on-chain",
    icon: Blocks,
  },
  {
    id: "contributions",
    label: "Contributions",
    href: "#contributions",
    icon: Users,
  },
  {
    id: "cefi-insights",
    label: "CeFi Controls",
    href: "#cefi-insights",
    icon: ShieldCheck,
  },
];

/**
 * White-primary dashboard layout shell with a fixed left sidebar on desktop,
 * collapsible drawer on mobile, and a confirmation modal for logging out.
 */
export function DashboardShell({
  children,
  activeSection = null,
  onSelectSection,
}: DashboardShellProps) {
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  useEffect(() => {
    if (!logoutModalOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !isLoggingOut) {
        setLogoutModalOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [logoutModalOpen, isLoggingOut]);

  async function handleConfirmLogout() {
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logoutUser();
      setLogoutModalOpen(false);
      router.push("/login");
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to log out right now. Please try again."
      );
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-dvh bg-neutral-50 text-neutral-950">
      {/* Desktop Left Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-neutral-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-neutral-200 px-6">
          <span className="text-lg font-bold tracking-tight text-[#111B2E]">
            OpenTreasury
          </span>
        </div>

        <nav
          aria-label="Dashboard navigation"
          className="flex flex-1 flex-col gap-1 px-3 py-5"
        >
          <p className="px-3 pb-2 font-mono text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
            Menu
          </p>
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? "true" : undefined}
                onClick={(e) => {
                  if (onSelectSection) {
                    e.preventDefault();
                    onSelectSection(item.id);
                  }
                }}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "bg-neutral-100 font-semibold text-[#111B2E]"
                    : "font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-[#111B2E]" : "text-neutral-500"
                  }`}
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-3">
          <button
            type="button"
            onClick={() => {
              setLogoutError(null);
              setLogoutModalOpen(true);
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation drawer"
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
          />
          <aside className="relative z-10 flex h-full w-64 flex-col border-r border-neutral-200 bg-white shadow-xl">
            <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
              <span className="text-base font-bold tracking-tight text-[#111B2E]">
                OpenTreasury
              </span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 hover:bg-neutral-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile dashboard navigation"
              className="flex flex-1 flex-col gap-1 px-3 py-4"
            >
              {NAV_LINKS.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? "true" : undefined}
                    onClick={(e) => {
                      setMobileNavOpen(false);
                      if (onSelectSection) {
                        e.preventDefault();
                        onSelectSection(item.id);
                      }
                    }}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      isActive
                        ? "bg-neutral-100 font-semibold text-[#111B2E]"
                        : "font-medium text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950"
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 ${
                        isActive ? "text-[#111B2E]" : "text-neutral-500"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            <div className="border-t border-neutral-200 p-3">
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  setLogoutError(null);
                  setLogoutModalOpen(true);
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-rose-50 hover:text-rose-700"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span>Log out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-neutral-200 bg-white/95 px-4 backdrop-blur-sm lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-700 hover:bg-neutral-100"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="text-sm font-bold tracking-tight text-neutral-950">
            OpenTreasury
          </span>
          <button
            type="button"
            onClick={() => {
              setLogoutError(null);
              setLogoutModalOpen(true);
            }}
            aria-label="Log out"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-600 hover:bg-rose-50 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-[1400px] flex-1 px-5 py-7 sm:px-8 sm:py-9">
          {children}
        </main>
      </div>

      {/* Log Out Confirmation Modal */}
      {logoutModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-dialog-title"
          aria-describedby="logout-dialog-description"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <button
            type="button"
            aria-label="Dismiss log out dialog"
            disabled={isLoggingOut}
            onClick={() => setLogoutModalOpen(false)}
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          <div className="relative z-10 w-full max-w-sm rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600">
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </div>

            <h2
              id="logout-dialog-title"
              className="mt-4 text-lg font-semibold text-neutral-950"
            >
              Log out of OpenTreasury?
            </h2>
            <p
              id="logout-dialog-description"
              className="mt-1.5 text-sm leading-relaxed text-neutral-600"
            >
              Your current session will be cleared and you&apos;ll need to sign
              in again to access the treasury dashboard.
            </p>

            {logoutError && (
              <p className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {logoutError}
              </p>
            )}

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={() => setLogoutModalOpen(false)}
                className="rounded-lg border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isLoggingOut}
                onClick={handleConfirmLogout}
                className="rounded-lg bg-[#111B2E] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1a2944] disabled:opacity-50"
              >
                {isLoggingOut ? "Logging out..." : "Log out"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
