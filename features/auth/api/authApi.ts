import type { AuthCredentials, AuthSession } from "../types/auth.types";

/**
 * Authenticates a user with email and password.
 * Replace this stub with your actual API client call.
 */
export async function loginWithCredentials(
  credentials: AuthCredentials,
): Promise<AuthSession> {
  // Placeholder implementation
  return {
    userId: "user_1",
    email: credentials.email,
    accessToken: "placeholder-token",
  };
}
