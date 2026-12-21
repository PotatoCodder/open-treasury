import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import {
  ForgotPasswordForm,
  FullScreenBlockchainBg,
} from "@/features/auth";

export const metadata: Metadata = {
  title: "Account Recovery",
};

/**
 * Forgot password / account recovery route (/forgot-password).
 */
export default function ForgotPasswordPage() {
  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#111B2E] px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
      <FullScreenBlockchainBg />

      {/* Back to home link */}
      <div className="absolute top-[max(1.25rem,env(safe-area-inset-top))] left-5 z-20 sm:left-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Go back?</span>
        </Link>
      </div>

      {/* Elevate form card above the absolute-positioned background SVG */}
      <div className="relative z-10 flex w-full justify-center">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}