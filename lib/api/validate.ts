import type { NextRequest } from "next/server";
import type { ZodType } from "zod";

import { apiError, type ApiErrorBody } from "./response";

type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: ReturnType<typeof apiError> };

/**
 * Safely parses a JSON request body and validates it against a Zod schema.
 */
export async function parseAndValidateBody<T>(
  request: NextRequest,
  schema: ZodType<T>,
): Promise<ValidationResult<T>> {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return {
      ok: false,
      response: apiError("INVALID_JSON", "Request body must be valid JSON.", 400),
    };
  }

  const parsed = schema.safeParse(rawBody);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));

    return {
      ok: false,
      response: apiError(
        "VALIDATION_ERROR",
        "Validation failed.",
        400,
        details,
      ) as ReturnType<typeof apiError> & { body?: ApiErrorBody },
    };
  }

  return { ok: true, data: parsed.data };
}
