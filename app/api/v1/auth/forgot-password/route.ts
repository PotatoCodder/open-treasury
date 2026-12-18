import type { NextRequest } from "next/server";

import { forgotPasswordSchema } from "@/features/auth/components/schema/schemas";
import { checkRateLimit, getClientIp } from "@/lib/api/rateLimit";
import { apiError, apiSuccess, handleApiError } from "@/lib/api/response";
import { parseAndValidateBody } from "@/lib/api/validate";
import { hashPassword } from "@/lib/security/password";

const FORGOT_PASSWORD_RATE_LIMIT = {
  windowMs: 60 * 1000,
  maxRequests: 5,
};

/**
 * POST /api/v1/auth/forgot-password
 * Validates recovery payload, hashes the new password, and returns a generic
 * anti-enumeration response.
 */
export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(
      `auth:forgot-password:${clientIp}`,
      FORGOT_PASSWORD_RATE_LIMIT,
    );

    if (!rateLimit.allowed) {
      return apiError(
        "RATE_LIMIT_EXCEEDED",
        "Too many password reset attempts. Please try again shortly.",
        429,
        undefined,
        rateLimit.headers,
      );
    }

    const validation = await parseAndValidateBody(request, forgotPasswordSchema);
    if (!validation.ok) {
      return validation.response;
    }

    const { password } = validation.data;

    // Hash new password before updating DB and invalidating active refresh tokens
    const newPasswordHash = await hashPassword(password);
    void newPasswordHash; // Replace with OTP verification + DB password update

    return apiSuccess(
      {
        message:
          "If an account matches the provided details, the password has been reset.",
      },
      200,
      rateLimit.headers,
    );
  } catch (error) {
    return handleApiError(error);
  }
}
