import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

import { signupSchema } from "@/features/auth/components/schema/schemas";
import { checkRateLimit, getClientIp } from "@/lib/api/rateLimit";
import { apiError, apiSuccess, handleApiError } from "@/lib/api/response";
import { parseAndValidateBody } from "@/lib/api/validate";
import { setAuthCookies } from "@/lib/security/cookies";
import { signAccessToken, signRefreshToken } from "@/lib/security/jwt";
import { hashPassword } from "@/lib/security/password";

const SIGNUP_RATE_LIMIT = {
  windowMs: 60 * 1000,
  maxRequests: 5,
};

/**
 * POST /api/v1/auth/signup
 * Validates registration payload, hashes password with scrypt, and issues session cookies.
 */
export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(
      `auth:signup:${clientIp}`,
      SIGNUP_RATE_LIMIT,
    );

    if (!rateLimit.allowed) {
      return apiError(
        "RATE_LIMIT_EXCEEDED",
        "Too many signup attempts. Please try again shortly.",
        429,
        undefined,
        rateLimit.headers,
      );
    }

    const validation = await parseAndValidateBody(request, signupSchema);
    if (!validation.ok) {
      return validation.response;
    }

    const { email, password, phone } = validation.data;
    const normalizedEmail = email.trim().toLowerCase();

    // Hash password with scrypt before persisting to database
    const passwordHash = await hashPassword(password);
    void passwordHash; // Replace with DB insert (email, passwordHash, phone)

    const userId = `usr_${randomUUID()}`;
    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(userId, normalizedEmail),
      signRefreshToken(userId, normalizedEmail),
    ]);

    const response = apiSuccess(
      {
        user: {
          id: userId,
          email: normalizedEmail,
          phone,
        },
      },
      201,
      rateLimit.headers,
    );

    return setAuthCookies(response, accessToken, refreshToken);
  } catch (error) {
    return handleApiError(error);
  }
}
