import { apiSuccess } from "@/lib/api/response";

/**
 * GET /api/v1/health
 * Basic health check endpoint for API v1.
 */
export async function GET() {
  return apiSuccess({
    status: "ok",
    version: "v1",
    timestamp: new Date().toISOString(),
  });
}
