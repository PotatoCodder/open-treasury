import type { Metadata } from "next";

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

      {/* Elevate form card above the absolute-positioned background SVG */}
      <div className="relative z-10 flex w-full justify-center">
        <ForgotPasswordForm />
      </div>
    </main>
  );
}