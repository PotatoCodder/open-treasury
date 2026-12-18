import { NextResponse } from "next/server";

/**
 * Standard security headers applied to API responses, especially auth endpoints.
 */
export const API_SECURITY_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

/**
 * Attaches standard security headers to a NextResponse instance.
 */
export function withSecurityHeaders<T>(
  response: NextResponse<T>,
  extraHeaders?: Record<string, string>,
): NextResponse<T> {
  for (const [key, value] of Object.entries(API_SECURITY_HEADERS)) {
    response.headers.set(key, value);
  }

  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      response.headers.set(key, value);
    }
  }

  return response;
}
