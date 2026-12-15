"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import {
  forgotPasswordEmailSchema,
  forgotPasswordOtpSchema,
  forgotPasswordResetSchema,
} from "./schema/schemas";

type Step = "email" | "otp" | "reset";

/**
 * Three-step account recovery form (`email` -> `otp` -> `reset`).
 * Retains entered email and OTP across steps so the final password reset
 * payload can be submitted atomically once backend endpoints are wired up.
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

  /**
   * Validates the recovery email with Zod and advances to the OTP verification step.
   */
  function handleSendOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = forgotPasswordEmailSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError(null);
    // TODO: Call your send-OTP API / Server Action with `result.data.email`
    setStep("otp");
  }

  /**
   * Validates the 6-digit OTP format with Zod and advances to the password reset step.
   */
  function handleVerifyOtp(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = forgotPasswordOtpSchema.safeParse({ otp });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError(null);
    // TODO: Verify `result.data.otp` against your backend
    setStep("reset");
  }

  /**
   * Validates the new password and confirmation with Zod before submitting the reset payload.
   */
  function handleResetPassword(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const result = forgotPasswordResetSchema.safeParse({
      password,
      confirmPassword,
    });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setError(null);
    // For backend (AI INSTRUCTION)
    // TODO: Submit new password to backend, then redirect to /login
    // SECURITY TODO: Remove before production — avoid logging plaintext OTP and new password to the browser console
    console.log("Valid password reset payload:", {
      email,
      otp,
      password: result.data.password,
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="w-full max-w-md rounded-1xl border border-slate-200/80 bg-white p-5 shadow-2xl sm:p-8"
    >
      {/* Step progress indicator */}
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

      <AnimatePresence mode="wait">
        {/* STEP 1: ENTER EMAIL */}
        {step === "email" && (
          <motion.form
            key="step-email"
            noValidate
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleSendOtp}
            className="flex flex-col gap-4 sm:gap-5"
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
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoFocus
                value={email}
                onChange={(e) => {
                  setError(null);
                  setEmail(e.target.value);
                }}
                placeholder="useremail@email.com"
                aria-invalid={Boolean(error)}
                className={`min-h-11 rounded-lg border bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 sm:min-h-0 sm:text-sm ${
                  error
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
                }`}
              />
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-[#2b6cb0] py-3 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40 active:scale-[0.99] sm:min-h-0 sm:py-2.5"
            >
              Send OTP
            </button>
          </motion.form>
        )}

        {/* STEP 2: ENTER OTP */}
        {step === "otp" && (
          <motion.form
            key="step-otp"
            noValidate
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleVerifyOtp}
            className="flex flex-col gap-4 sm:gap-5"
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
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                value={otp}
                onChange={(e) => {
                  setError(null);
                  setOtp(e.target.value.replace(/\D/g, ""));
                }}
                placeholder="000000"
                aria-invalid={Boolean(error)}
                className={`min-h-11 rounded-lg border bg-white px-3.5 py-2.5 text-center font-mono text-lg tracking-[0.25em] text-slate-900 placeholder:text-slate-300 focus:outline-none focus:ring-2 sm:min-h-0 sm:tracking-[0.4em] ${
                  error
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                    : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
                }`}
              />
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              className="min-h-11 w-full rounded-lg bg-[#2b6cb0] py-3 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40 active:scale-[0.99] sm:min-h-0 sm:py-2.5"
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
                className="inline-flex min-h-9 items-center font-medium text-slate-600 hover:text-slate-900 sm:min-h-0"
              >
                Change email
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  console.log("Resend OTP to", email);
                }}
                className="inline-flex min-h-9 items-center font-semibold text-blue-600 hover:underline sm:min-h-0"
              >
                Resend OTP
              </button>
            </div>
          </motion.form>
        )}

        {/* STEP 3: NEW PASSWORD + RE-ENTER PASSWORD */}
        {step === "reset" && (
          <motion.form
            key="step-reset"
            noValidate
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onSubmit={handleResetPassword}
            className="flex flex-col gap-4 sm:gap-5"
          >
            <div className="flex flex-col gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Set new password
              </h1>
              <p className="text-sm text-slate-500">
                At least 8 characters, 1 uppercase letter &amp; 1 number.
              </p>
            </div>

            {/* New password */}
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
                  autoComplete="new-password"
                  autoFocus
                  value={password}
                  onChange={(e) => {
                    setError(null);
                    setPassword(e.target.value);
                  }}
                  placeholder="Enter new password"
                  aria-invalid={Boolean(error)}
                  className={`min-h-11 w-full rounded-lg border bg-white py-2.5 pr-11 pl-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 sm:min-h-0 sm:text-sm ${
                    error
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition-colors hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Re-enter password */}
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
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setError(null);
                    setConfirmPassword(e.target.value);
                  }}
                  placeholder="Re-enter new password"
                  aria-invalid={Boolean(error)}
                  className={`min-h-11 w-full rounded-lg border bg-white py-2.5 pr-11 pl-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 sm:min-h-0 sm:text-sm ${
                    error
                      ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                      : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition-colors hover:text-slate-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}

            <button
              type="submit"
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2b6cb0] py-3 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40 active:scale-[0.99] sm:min-h-0 sm:py-2.5"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>Reset password</span>
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Back to Login link */}
      <div className="mt-6 border-t border-slate-100 pt-4 text-center">
        <Link
          href="/login"
          className="inline-flex min-h-9 items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 sm:min-h-0"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to log in</span>
        </Link>
      </div>
    </motion.div>
  );
}