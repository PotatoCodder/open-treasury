import { z } from "zod";

/**
 * Login credentials validation schema.
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .email("Please enter a valid email address"),
  password: z
    .string()
    .min(1, "Password is required")
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

// Signup Step 1: Email
export const signupEmailSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required")
    .max(254, "Email address is too long")
    .email("Please enter a valid email address"),
});

// Signup Step 2: Password & Confirm Password
export const signupPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long")
      .max(128, "Password must be at most 128 characters")
      .regex(/[A-Z]/, "Must include at least one uppercase letter")
      .regex(/[0-9]/, "Must include at least one number"),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password")
      .max(128, "Password must be at most 128 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

// Signup Step 3: Phone Number
export const signupPhoneSchema = z.object({
  phone: z
    .string()
    .max(20, "Phone number is too long")
    .refine(
      (val) => val.replace(/\D/g, "").length >= 10,
      "Please enter a valid phone number (at least 10 digits)"
    ),
});

// Signup Step 4: SMS Verification Code
export const signupOtpSchema = z.object({
  code: z
    .string()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code sent to your phone"),
});
/**
 * Combined multi-step signup payload schema for Server Actions / API validation.
 */
export const signupSchema = signupEmailSchema
  .extend({
    ...signupPasswordSchema.shape,
    ...signupPhoneSchema.shape,
    ...signupOtpSchema.shape,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });


/**
 * Forgot-password Step 1 schema (reuses signup email rules).
 */
export const forgotPasswordEmailSchema = signupEmailSchema;

/**
 * Forgot-password Step 2 schema: strictly 6 numeric digits.
 */
export const forgotPasswordOtpSchema = z.object({
  otp: z
    .string()
    .regex(/^\d{6}$/, "Please enter the 6-digit verification code"),
});

/**
 * Forgot-password Step 3 schema (reuses signup password + confirmation rules).
 */
export const forgotPasswordResetSchema = signupPasswordSchema;

/**
 * Combined account recovery payload schema for final submission validation.
 */
export const forgotPasswordSchema = forgotPasswordEmailSchema
  .extend({
    ...forgotPasswordOtpSchema.shape,
    ...forgotPasswordResetSchema.shape,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;