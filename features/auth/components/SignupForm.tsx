"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Mail,
  Lock,
  Phone,
  ShieldCheck,
} from "lucide-react";

import {
  signupEmailSchema,
  signupPasswordSchema,
  signupPhoneSchema,
  signupOtpSchema,
  type SignupInput,
} from "./schema/schemas";

// Slide animation variants driven by navigation direction (1 = Next, -1 = Previous)
const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 28 : -28,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -28 : 28,
    opacity: 0,
  }),
};

/**
 * Multi-step account registration flow (step 0 entry -> steps 1-4 credentials,
 * phone, and OTP verification -> step 5 completion).
 */
export function SignupForm() {
  const [step, setStep] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [formData, setFormData] = useState<SignupInput>({
    email: "",
    password: "",
    confirmPassword: "",
    phone: "",
    code: "",
  });

  /**
   * Updates a single signup field in state and clears any active step error.
   */
  function updateField(field: keyof SignupInput, value: string) {
    setError("");
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  /**
   * Simulates an async API round-trip while showing the skeleton shimmer state.
   */
  async function simulateAsyncAction(callback: () => void) {
    setIsLoading(true);
    setError("");
    await new Promise((resolve) => setTimeout(resolve, 900));
    setIsLoading(false);
    callback();
  }

  /**
   * Transitions to `nextStep`, updating slide `direction` based on forward/backward movement.
   */
  function goToStep(nextStep: number) {
    setDirection(nextStep > step ? 1 : -1);
    setError("");
    setStep(nextStep);
  }

  /**
   * Validates the current step's fields against its Zod schema before advancing.
   */
  function handleNext() {
    // Step 1: Validate Email with Zod
    if (step === 1) {
      const result = signupEmailSchema.safeParse({ email: formData.email });
      if (!result.success) {
        setError(result.error.issues[0].message);
        return;
      }
      goToStep(2);
    }

    // Step 2: Validate Password & Confirm Password with Zod
    else if (step === 2) {
      const result = signupPasswordSchema.safeParse({
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });
      if (!result.success) {
        setError(result.error.issues[0].message);
        return;
      }
      goToStep(3);
    }

    // Step 3: Validate Phone & Trigger SMS Code
    else if (step === 3) {
      const result = signupPhoneSchema.safeParse({ phone: formData.phone });
      if (!result.success) {
        setError(result.error.issues[0].message);
        return;
      }
      simulateAsyncAction(() => {
        goToStep(4);
      });
    }

    // Step 4: Verify 6-Digit OTP Code & Complete Account Creation
    else if (step === 4) {
      const result = signupOtpSchema.safeParse({ code: formData.code });
      if (!result.success) {
        setError(result.error.issues[0].message);
        return;
      }
      simulateAsyncAction(() => {
        // SECURITY TODO: Remove before production — avoid logging plaintext passwords, phone, and OTP to the browser console
        console.log("Account created:", formData);
        goToStep(5);
      });
    }
  }

  /**
   * Navigates back one step unless an async transition is currently in flight.
   */
  function handlePrevious() {
    if (isLoading) return;
    goToStep(step - 1);
  }

  /**
   * Handles Enter-key form submissions on active manual signup steps (1-4).
   */
  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step >= 1 && step <= 4 && !isLoading) {
      handleNext();
    }
  }

  return (
    <div className="w-full max-w-md">
      <AnimatePresence mode="wait">
        {/* STEP 0: INITIAL LANDING VIEW */}
        {step === 0 ? (
          <motion.div
            key="entry-view"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-4 sm:gap-5"
          >
            {/* Header */}
            <div className="flex flex-col gap-1.5 sm:gap-2">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Sign Up
              </h2>
              <p className="text-sm text-slate-500">
                Enter your details to make your account.
              </p>
            </div>

            {/* Google OAuth button */}
            <button
              type="button"
              onClick={() => console.log("Google sign-in clicked")}
              className="flex min-h-11 w-full items-center justify-center gap-3 rounded-lg border border-slate-300 bg-white py-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50 active:scale-[0.99] sm:min-h-0 sm:py-2.5"
            >
              <GoogleIcon className="h-5 w-5" />
              <span>Continue with Google</span>
            </button>

            {/* Divider */}
            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200" />
              <span className="mx-4 flex-shrink text-xs text-slate-500">
                or make account manually
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

            {/* Manually sign up */}
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#2b6cb0] py-3 text-sm font-medium text-white shadow-sm transition hover:bg-[#22568c] active:scale-[0.99] sm:min-h-0 sm:py-2.5"
            >
              <span>Sign up manually</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            {/* Sign in prompt (client-side Link preserves split layout state) */}
            <p className="mt-1 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                href="/login"
                className="inline-flex min-h-9 items-center font-semibold text-blue-600 hover:underline sm:min-h-0"
              >
                Sign in
              </Link>
            </p>
          </motion.div>
        ) : (
          /* STEPS 1 TO 5: MULTI-STEP CARD */
          <motion.div
            key="wizard-card"
            initial={{ opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-lg shadow-slate-200/50 sm:p-6"
          >
            {/* Top Progress Indicator (Visible on Steps 1-4) */}
            {step < 5 && (
              <div className="mb-6">
                <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-500">
                  <span>Step {step} of 4</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <motion.div
                    className="h-full bg-[#2b6cb0]"
                    initial={false}
                    animate={{ width: `${(step / 4) * 100}%` }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  />
                </div>
              </div>
            )}

            <form noValidate onSubmit={handleFormSubmit} className="relative">
              <AnimatePresence mode="wait" custom={direction}>
                {isLoading ? (
                  <motion.div
                    key="skeleton-loader"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <FormSkeleton />
                  </motion.div>
                ) : (
                  <motion.div
                    key={step}
                    custom={direction}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.24, ease: "easeInOut" }}
                    className="flex flex-col gap-4"
                  >
                    {/* STEP 1: EMAIL */}
                    {step === 1 && (
                      <>
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                            <Mail className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                              What&apos;s your email?
                            </h3>
                            <p className="text-xs text-slate-500">
                              We&apos;ll use this for your account login.
                            </p>
                          </div>
                        </div>

                        <div className="mt-1 flex flex-col gap-1.5">
                          <label
                            htmlFor="email"
                            className="text-xs font-medium text-slate-700"
                          >
                            Email address
                          </label>
                          <input
                            id="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            autoFocus
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={(e) =>
                              updateField("email", e.target.value)
                            }
                            className={`min-h-11 w-full rounded-lg border px-3.5 py-2.5 text-base text-slate-900 outline-none transition focus:ring-2 sm:min-h-0 sm:text-sm ${
                              error
                                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                                : "border-slate-300 focus:border-[#2b6cb0] focus:ring-[#2b6cb0]/20"
                            }`}
                          />
                        </div>
                      </>
                    )}

                    {/* STEP 2: PASSWORD & CONFIRM PASSWORD */}
                    {step === 2 && (
                      <>
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                            <Lock className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                              Create a password
                            </h3>
                            <p className="text-xs text-slate-500">
                              At least 8 characters, 1 uppercase letter &amp; 1
                              number.
                            </p>
                          </div>
                        </div>

                        {/* Password Field */}
                        <div className="mt-1 flex flex-col gap-1.5">
                          <label
                            htmlFor="password"
                            className="text-xs font-medium text-slate-700"
                          >
                            Password
                          </label>
                          <div className="relative">
                            <input
                              id="password"
                              type={showPassword ? "text" : "password"}
                              autoComplete="new-password"
                              autoFocus
                              placeholder="••••••••"
                              value={formData.password}
                              onChange={(e) =>
                                updateField("password", e.target.value)
                              }
                              className={`min-h-11 w-full rounded-lg border py-2.5 pl-3.5 pr-11 text-base text-slate-900 outline-none transition focus:ring-2 sm:min-h-0 sm:text-sm ${
                                error
                                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                                  : "border-slate-300 focus:border-[#2b6cb0] focus:ring-[#2b6cb0]/20"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              aria-label={
                                showPassword ? "Hide password" : "Show password"
                              }
                              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
                            >
                              {showPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Confirm Password Field */}
                        <div className="flex flex-col gap-1.5">
                          <label
                            htmlFor="confirmPassword"
                            className="text-xs font-medium text-slate-700"
                          >
                            Confirm password
                          </label>
                          <div className="relative">
                            <input
                              id="confirmPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              autoComplete="new-password"
                              placeholder="••••••••"
                              value={formData.confirmPassword}
                              onChange={(e) =>
                                updateField("confirmPassword", e.target.value)
                              }
                              className={`min-h-11 w-full rounded-lg border py-2.5 pl-3.5 pr-11 text-base text-slate-900 outline-none transition focus:ring-2 sm:min-h-0 sm:text-sm ${
                                error
                                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                                  : "border-slate-300 focus:border-[#2b6cb0] focus:ring-[#2b6cb0]/20"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
                              aria-label={
                                showConfirmPassword
                                  ? "Hide confirm password"
                                  : "Show confirm password"
                              }
                              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-600"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {/* STEP 3: PHONE NUMBER */}
                    {step === 3 && (
                      <>
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                            <Phone className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                              Add your phone number
                            </h3>
                            <p className="text-xs text-slate-500">
                              We&apos;ll send a verification code via SMS.
                            </p>
                          </div>
                        </div>

                        <div className="mt-1 flex flex-col gap-1.5">
                          <label
                            htmlFor="phone"
                            className="text-xs font-medium text-slate-700"
                          >
                            Phone number
                          </label>
                          <input
                            id="phone"
                            type="tel"
                            autoComplete="tel"
                            autoFocus
                            placeholder="+63 900 000 0000"
                            value={formData.phone}
                            onChange={(e) =>
                              updateField("phone", e.target.value)
                            }
                            className={`min-h-11 w-full rounded-lg border px-3.5 py-2.5 text-base text-slate-900 outline-none transition focus:ring-2 sm:min-h-0 sm:text-sm ${
                              error
                                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                                : "border-slate-300 focus:border-[#2b6cb0] focus:ring-[#2b6cb0]/20"
                            }`}
                          />
                        </div>
                      </>
                    )}

                    {/* STEP 4: VERIFY PHONE CODE */}
                    {step === 4 && (
                      <>
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-[#2b6cb0]">
                            <ShieldCheck className="h-5 w-5" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-slate-900">
                              Verify your number
                            </h3>
                            <p className="text-xs text-slate-500">
                              Sent to{" "}
                              <span className="font-medium text-slate-700">
                                {formData.phone}
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="mt-1 flex flex-col gap-1.5">
                          <div className="flex items-center justify-between">
                            <label
                              htmlFor="code"
                              className="text-xs font-medium text-slate-700"
                            >
                              Verification code
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                simulateAsyncAction(() => {
                                  console.log("Resent code to", formData.phone);
                                })
                              }
                              className="inline-flex min-h-9 items-center text-xs font-medium text-[#2b6cb0] hover:underline sm:min-h-0"
                            >
                              Resend code
                            </button>
                          </div>
                          <input
                            id="code"
                            type="text"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            maxLength={6}
                            autoFocus
                            placeholder="123456"
                            value={formData.code}
                            onChange={(e) =>
                              updateField(
                                "code",
                                e.target.value.replace(/\D/g, "")
                              )
                            }
                            className={`min-h-11 w-full rounded-lg border px-3.5 py-2.5 text-center font-mono text-lg font-semibold tracking-[0.25em] text-slate-900 outline-none transition focus:ring-2 sm:min-h-0 sm:tracking-[0.35em] ${
                              error
                                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                                : "border-slate-300 focus:border-[#2b6cb0] focus:ring-[#2b6cb0]/20"
                            }`}
                          />
                        </div>
                      </>
                    )}

                    {/* STEP 5: SUCCESSFUL WITH ANIMATED LUCIDE CHECKMARK */}
                    {step === 5 && (
                      <div className="flex flex-col items-center py-4 text-center">
                        <motion.div
                          initial={{ scale: 0, rotate: -30 }}
                          animate={{ scale: 1, rotate: 0 }}
                          transition={{
                            type: "spring",
                            stiffness: 280,
                            damping: 18,
                          }}
                          className="relative mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"
                        >
                          <motion.span
                            initial={{ scale: 0.8, opacity: 0.6 }}
                            animate={{ scale: 1.45, opacity: 0 }}
                            transition={{ duration: 0.9, ease: "easeOut" }}
                            className="absolute inset-0 rounded-full bg-emerald-400"
                          />
                          <Check className="h-8 w-8 stroke-[2.75]" />
                        </motion.div>

                        <h3 className="text-xl font-bold text-slate-900">
                          Account Created!
                        </h3>
                        <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                          Your email and phone number have been verified. You&apos;re
                          all set to get started.
                        </p>

                        <div className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span className="truncate">{formData.email}</span>
                        </div>

                        <Link
                          href="/dashboard"
                          className="mt-6 flex min-h-11 w-full items-center justify-center rounded-lg bg-[#2b6cb0] py-3 text-sm font-medium text-white transition hover:bg-[#22568c] sm:min-h-0 sm:py-2.5"
                        >
                          Continue to Dashboard
                        </Link>
                      </div>
                    )}

                    {/* Inline Validation Error */}
                    {error && (
                      <motion.p
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="flex items-center gap-1.5 text-xs font-medium text-red-600"
                      >
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{error}</span>
                      </motion.p>
                    )}

                    {/* Navigation Buttons (Previous & Next) for Steps 1–4 */}
                    {step >= 1 && step <= 4 && (
                      <div className="mt-3 flex items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={handlePrevious}
                          className="flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-[0.98] sm:min-h-0 sm:py-2.5"
                        >
                          <ArrowLeft className="h-4 w-4" />
                          <span>Previous</span>
                        </button>

                        <button
                          type="submit"
                          className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#2b6cb0] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#22568c] active:scale-[0.98] sm:min-h-0 sm:py-2.5"
                        >
                          <span>
                            {step === 3
                              ? "Send Code"
                              : step === 4
                                ? "Verify & Finish"
                                : "Next"}
                          </span>
                          {step < 4 && <ArrowRight className="h-4 w-4" />}
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Skeleton shimmer placeholder matching step card dimensions to prevent layout shift
 * while async SMS/OTP steps are loading.
 */
function FormSkeleton() {
  return (
    <div className="flex flex-col gap-4 py-1" aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 animate-pulse rounded-lg bg-slate-200" />
        <div className="flex flex-1 flex-col gap-2">
          <div className="h-4 w-2/5 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-3/5 animate-pulse rounded bg-slate-100" />
        </div>
      </div>

      <div className="mt-1 flex flex-col gap-2">
        <div className="h-3 w-24 animate-pulse rounded bg-slate-200" />
        <div className="h-10 w-full animate-pulse rounded-lg bg-slate-200/80" />
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 pt-2">
        <div className="h-10 w-28 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-10 flex-1 animate-pulse rounded-lg bg-slate-200" />
      </div>
    </div>
  );
}

/**
 * Decorative multi-color Google "G" SVG mark for the OAuth button.
 */
function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}