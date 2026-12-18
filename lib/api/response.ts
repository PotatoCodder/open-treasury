import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { withSecurityHeaders } from "@/lib/security/headers";

export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details?: ApiErrorDetail[];
  };
}

export interface ApiSuccessBody<T> {
  success: true;
  data: T;
}

/**
 * Returns a standardized JSON success response with security headers.
 */
export function apiSuccess<T>(
  data: T,
  status = 200,
  extraHeaders?: Record<string, string>,
): NextResponse<ApiSuccessBody<T>> {
  const response = NextResponse.json({ success: true as const, data }, { status });
  return withSecurityHeaders(response, extraHeaders);
}

/**
 * Returns a standardized JSON error response with security headers.
 */
export function apiError(
  code: string,
  message: string,
  status = 400,
  details?: ApiErrorDetail[],
  extraHeaders?: Record<string, string>,
): NextResponse<ApiErrorBody> {
  const response = NextResponse.json(
    {
      success: false as const,
      error: {
        code,
        message,
        ...(details && details.length > 0 ? { details } : {}),
      },
    },
    { status },
  );

  return withSecurityHeaders(response, extraHeaders);
}

/**
 * Formats unknown errors into safe, non-leaking API error responses.
 */
export function handleApiError(error: unknown): NextResponse<ApiErrorBody> {
  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    return apiError("VALIDATION_ERROR", "Invalid request payload.", 400, details);
  }

  return apiError(
    "INTERNAL_SERVER_ERROR",
    "An unexpected error occurred. Please try again later.",
    500,
  );
}
