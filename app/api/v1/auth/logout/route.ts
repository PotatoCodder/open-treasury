import { apiSuccess } from "@/lib/api/response";
import { clearAuthCookies } from "@/lib/security/cookies";

/**
 * POST /api/v1/auth/logout
 * Clears httpOnly authentication cookies.
 */
export async function POST() {
  const response = apiSuccess({ loggedOut: true });
  return clearAuthCookies(response);
}
