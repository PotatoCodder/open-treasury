import { randomUUID } from "node:crypto";

import { SignJWT, jwtVerify, type JWTPayload } from "jose";

const JWT_ISSUER = "open-treasury";
const JWT_AUDIENCE = "open-treasury-web";
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";

const DEV_FALLBACK_SECRET =
  "dev-only-insecure-secret-change-in-production-min-32-chars";

export interface AuthTokenPayload extends JWTPayload {
  sub: string;
  email: string;
  tokenType: "access" | "refresh";
}

/**
 * Resolves the HMAC secret key for signing and verifying JWTs.
 * Throws in production if AUTH_JWT_SECRET is missing or shorter than 32 characters.
 */
function getJwtSecretKey(): Uint8Array {
  const secret = process.env.AUTH_JWT_SECRET;

  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_JWT_SECRET must be set and at least 32 characters in production.",
      );
    }
    return new TextEncoder().encode(DEV_FALLBACK_SECRET);
  }

  return new TextEncoder().encode(secret);
}

/**
 * Signs a short-lived access JWT using jose (HS256).
 */
export async function signAccessToken(
  userId: string,
  email: string,
): Promise<string> {
  return new SignJWT({ email, tokenType: "access" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_TTL)
    .sign(getJwtSecretKey());
}

/**
 * Signs a longer-lived refresh JWT using jose (HS256).
 */
export async function signRefreshToken(
  userId: string,
  email: string,
): Promise<string> {
  return new SignJWT({ email, tokenType: "refresh" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_TTL)
    .sign(getJwtSecretKey());
}

/**
 * Verifies an access or refresh JWT and returns its typed payload.
 */
export async function verifyAuthToken(
  token: string,
  expectedType: "access" | "refresh" = "access",
): Promise<AuthTokenPayload> {
  const { payload } = await jwtVerify<AuthTokenPayload>(
    token,
    getJwtSecretKey(),
    {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    },
  );

  if (payload.tokenType !== expectedType || !payload.sub) {
    throw new Error("Invalid token type or subject");
  }

  return payload;
}
