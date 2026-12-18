import type { ReactNode } from "react";

interface AppShellProps {
  children: ReactNode;
}

/**
 * Global application shell layout.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}
