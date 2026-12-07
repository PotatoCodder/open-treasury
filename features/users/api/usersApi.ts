import type { User } from "../types/users.types";

/**
 * Fetches a user profile by ID.
 * Replace this stub with your actual API client call.
 */
export async function fetchUserById(userId: string): Promise<User> {
  return {
    id: userId,
    name: "Sample User",
    email: "user@example.com",
    role: "member",
  };
}
