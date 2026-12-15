"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { motion } from "motion/react";

import { loginSchema, type LoginInput } from "./schema/schemas";

type FieldErrors = Partial<Record<keyof LoginInput, string>>;

/**
 * Login form component for the auth feature.
 * Validates inputs against `loginSchema` via uncontrolled `FormData` on submit.
 */
export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  /**
   * Clears a single field's validation error as soon as the user edits it.
   */
  function clearFieldError(field: keyof LoginInput) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  /**
   * Extracts credentials via `FormData`, validates them with `loginSchema`,
   * and maps the first Zod issue per field into `errors`.
   */
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const rawData = {
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    const result = loginSchema.safeParse(rawData);

    if (!result.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as keyof LoginInput;
        if (!fieldErrors[field]) {
          fieldErrors[field] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    // TODO: Wire up actual login API / Server Action with `result.data`
    // SECURITY TODO: Remove before production — avoid logging plaintext passwords to the browser console
    console.log("Valid login payload:", result.data);
  }

  return (
    <motion.form
      noValidate
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex w-full max-w-md flex-col gap-4 sm:gap-5"
      onSubmit={handleSubmit}
    >
      {/* Header */}
      <div className="flex flex-col gap-1.5 sm:gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Log in
        </h2>
        <p className="text-sm text-slate-500">
          Enter your details to log in to your account.
        </p>
      </div>

      {/* Email field */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="email"
          className="text-sm font-medium text-slate-800"
        >
          Email address
        </label>
        {/* text-base on mobile prevents iOS Safari auto-zoom on focus */}
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="useremail@email.com"
          onChange={() => clearFieldError("email")}
          aria-invalid={Boolean(errors.email)}
          className={`min-h-11 rounded-lg border bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 sm:min-h-0 sm:text-sm ${
            errors.email
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
          }`}
        />
        {errors.email && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.email}</span>
          </p>
        )}
      </div>

      {/* Password field + Forgot password */}
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-medium text-slate-800"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            onChange={() => clearFieldError("password")}
            aria-invalid={Boolean(errors.password)}
            className={`min-h-11 w-full rounded-lg border bg-white py-2.5 pr-11 pl-3.5 text-base text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 sm:min-h-0 sm:text-sm ${
              errors.password
                ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
                : "border-slate-300 focus:border-blue-600 focus:ring-blue-600/20"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 transition-colors hover:text-slate-600 focus:outline-none"
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {errors.password && (
          <p className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.password}</span>
          </p>
        )}

        <div className="mt-0.5 flex justify-end">
          <Link
            href="/forgot-password"
            className="inline-flex min-h-9 items-center text-sm font-medium text-blue-600 hover:underline sm:min-h-0"
          >
            Forgot password?
          </Link>
        </div>
      </div>

      {/* Primary Log in button */}
      <button
        type="submit"
        className="min-h-11 w-full rounded-lg bg-[#2b6cb0] py-3 text-sm font-semibold text-white transition hover:bg-[#235a94] focus:outline-none focus:ring-2 focus:ring-blue-600/40 active:scale-[0.99] sm:min-h-0 sm:py-2.5"
      >
        Log in
      </button>

      {/* Divider */}
      <div className="relative flex items-center py-1">
        <div className="grow border-t border-slate-200" />
        <span className="mx-4 shrink text-xs text-slate-500">
          or continue with Google
        </span>
        <div className="grow border-t border-slate-200" />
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

      {/* Sign up prompt */}
      <p className="mt-1 text-center text-sm text-slate-500">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="inline-flex min-h-9 items-center font-semibold text-blue-600 hover:underline sm:min-h-0"
        >
          Sign up
        </Link>
      </p>
    </motion.form>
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