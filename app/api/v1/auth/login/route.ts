import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";

import { loginSchema } from "@/features/auth/components/schema/schemas";
import { checkRateLimit, getClientIp } from "@/lib/api/rateLimit";
import { apiError, apiSuccess, handleApiError } from "@/lib/api/response";
import { parseAndValidateBody } from "@/lib/api/validate";
import { setAuthCookies } from "@/lib/security/cookies";
import { signAccessToken, signRefreshToken } from "@/lib/security/jwt";
import { hashPassword, verifyPassword } from "@/lib/security/password";

const LOGIN_RATE_LIMIT = {
  windowMs: 60 * 1000,
  maxRequests: 10,
};

/**
 * POST /api/v1/auth/login
 * Authenticates a user, issues jose JWTs, and sets httpOnly session cookies.
 */
export async function POST(request: NextRequest) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit(`auth:login:${clientIp}`, LOGIN_RATE_LIMIT);

    if (!rateLimit.allowed) {
      return apiError(
        "RATE_LIMIT_EXCEEDED",
        "Too many login attempts. Please try again shortly.",
        429,
        undefined,
        rateLimit.headers,
      );
    }

    const validation = await parseAndValidateBody(request, loginSchema);
    if (!validation.ok) {
      return validation.response;
    }

    const { email, password } = validation.data;
    const normalizedEmail = email.trim().toLowerCase();

    // Placeholder user lookup & password check: replace with DB query + verifyPassword(password, user.passwordHash)
    const demoHash = await hashPassword(password);
    const isPasswordValid = await verifyPassword(password, demoHash);

    if (!isPasswordValid) {
      return apiError(
        "INVALID_CREDENTIALS",
        "Invalid email or password.",
        401,
        undefined,
        rateLimit.headers,
      );
    }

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
        },
      },
      200,
      rateLimit.headers,
    );

    return setAuthCookies(response, accessToken, refreshToken);
  } catch (error) {
    return handleApiError(error);
  }
}
