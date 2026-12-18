import type {
  ForgotPasswordInput,
  LoginInput,
  SignupInput,
} from "../components/schema/schemas";
import type { AuthUser } from "../types/auth.types";

const AUTH_API_BASE = "/api/v1/auth";

interface ApiEnvelope<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

async function postAuth<TResponse>(
  path: string,
  payload?: unknown,
): Promise<TResponse> {
  const response = await fetch(`${AUTH_API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    ...(payload !== undefined ? { body: JSON.stringify(payload) } : {}),
  });

  const body = (await response.json()) as ApiEnvelope<TResponse>;

  if (!response.ok || !body.success || body.data === undefined) {
    throw new Error(body.error?.message || "Authentication request failed.");
  }

  return body.data;
}

/**
 * Authenticates a user via POST /api/v1/auth/login.
 */
export async function loginWithCredentials(
  credentials: LoginInput,
): Promise<{ user: AuthUser }> {
  return postAuth<{ user: AuthUser }>("/login", credentials);
}

/**
 * Registers a new user via POST /api/v1/auth/signup.
 */
export async function signupUser(
  payload: SignupInput,
): Promise<{ user: AuthUser }> {
  return postAuth<{ user: AuthUser }>("/signup", payload);
}

/**
 * Submits a password reset via POST /api/v1/auth/forgot-password.
 */
export async function resetPassword(
  payload: ForgotPasswordInput,
): Promise<{ message: string }> {
  return postAuth<{ message: string }>("/forgot-password", payload);
}

/**
 * Logs out the current user via POST /api/v1/auth/logout.
 */
export async function logoutUser(): Promise<{ loggedOut: boolean }> {
  return postAuth<{ loggedOut: boolean }>("/logout");
}
