"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

type Step = "email" | "otp" | "reset";

/**
 * Three-step account recovery form (`email` -> `otp` -> `reset`).
 * Retains entered email and OTP across steps so the final password reset
 * payload can be submitted atomically once backend endpoints are set up.
 */
export function ForgotPasswordForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    // TODO: Call your send-OTP API endpoint with `email`
    setStep("otp");
  }

  function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (otp.trim().length < 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }
    // TODO: Verify `otp` against your backend
    setStep("reset");
  }

  function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    // TODO: Submit new password to backend, then redirect to /login
    console.log({ email, otp, password });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-8 shadow-2xl"
    >
      {/* Progress bars stay lit for completed and active steps */}
      <div className="mb-6 flex items-center gap-2">
        {(["email", "otp", "reset"] as Step[]).map((s, idx) => {
          const currentIndex = ["email", "otp", "reset"].indexOf(step);
          const isCompleteOrActive = idx <= currentIndex;
          return (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
                isCompleteOrActive ? "bg-[#2b6cb0]" : "bg-slate-200"
              }`}
            />
          );
        })}
      </div>

      {/* Wait for the outgoing step to exit before mounting the next step */}
      <AnimatePresence mode="wait">
        {step === "email" && (
          <motion.form
            key="step-email"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSendOtp}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Forgot password?
              </h1>
              <p className="text-sm text-slate-500">
                Enter your account email and we&apos;ll send you a 6-digit
                verification code.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="reset-email"
                className="text-sm font-medium text-slate-800"
              >
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="useremail@email.com"
                required
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-[#2b6cb0] py-2.5 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            >
              Send OTP
            </button>
          </motion.form>
        )}

        {step === "otp" && (
          <motion.form
            key="step-otp"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleVerifyOtp}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Check your email
              </h1>
              <p className="text-sm text-slate-500">
                We sent a 6-digit OTP to{" "}
                <span className="font-medium text-slate-800">{email}</span>.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="otp-code"
                className="text-sm font-medium text-slate-800"
              >
                Verification code
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                // Strip non-digits so pasted or typed codes remain strictly numeric
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="000000"
                required
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-slate-900 placeholder:text-slate-300 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-lg bg-[#2b6cb0] py-2.5 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            >
              Verify code
            </button>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("email");
                }}
                className="font-medium text-slate-600 hover:text-slate-900"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={() => console.log("Resend OTP to", email)}
                className="font-semibold text-blue-600 hover:underline"
              >
                Resend OTP
              </button>
            </div>
          </motion.form>
        )}

        {step === "reset" && (
          <motion.form
            key="step-reset"
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleResetPassword}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Set new password
              </h1>
              <p className="text-sm text-slate-500">
                Choose a strong password for your account.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-password"
                className="text-sm font-medium text-slate-800"
              >
                New password
              </label>
              <div className="relative">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="confirm-password"
                className="text-sm font-medium text-slate-800"
              >
                Re-enter password
              </label>
              <div className="relative">
                <input
                  id="confirm-password"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 transition-colors hover:text-slate-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && <p className="text-xs font-medium text-red-600">{error}</p>}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#2b6cb0] py-2.5 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Reset password</span>
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="mt-6 border-t border-slate-100 pt-4 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to log in</span>
        </Link>
      </div>
    </motion.div>
  );
}