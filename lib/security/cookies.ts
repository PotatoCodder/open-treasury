import type { NextResponse } from "next/server";

export const ACCESS_COOKIE_NAME = "ot_access_token";
export const REFRESH_COOKIE_NAME = "ot_refresh_token";

const ACCESS_MAX_AGE_SECONDS = 15 * 60;
const REFRESH_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

const isProduction = process.env.NODE_ENV === "production";

/**
 * Sets hardened httpOnly authentication cookies on the response.
 */
export function setAuthCookies<T>(
  response: NextResponse<T>,
  accessToken: string,
  refreshToken: string,
): NextResponse<T> {
  response.cookies.set(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: ACCESS_MAX_AGE_SECONDS,
  });

  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api/v1/auth",
    maxAge: REFRESH_MAX_AGE_SECONDS,
  });

  return response;
}

/**
 * Clears authentication cookies on logout.
 */
export function clearAuthCookies<T>(
  response: NextResponse<T>,
): NextResponse<T> {
  response.cookies.set(ACCESS_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/api/v1/auth",
    maxAge: 0,
  });

  return response;
}
