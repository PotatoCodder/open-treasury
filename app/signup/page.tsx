// 1. Title
import type { Metadata } from "next";

// 2. The split layout -> follow the file
import { AuthSplitLayout, SignupForm } from "@/features/auth";

export const metadata: Metadata = {
    // Title set to OpenTreasury, feel free to change it whatever your liking
  title: "Sign up to OpenTreasury",
};

/**
 * Signup page route (/signup).
 */
export default function SignupPage() {
  return (
    <AuthSplitLayout eyebrow="Welcome to">
      <SignupForm />
    </AuthSplitLayout>
  );
}
