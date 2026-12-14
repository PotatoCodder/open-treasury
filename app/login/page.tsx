// 1. Title
import type { Metadata } from "next";

// 2. The split layout -> follow the file
import { AuthSplitLayout, LoginForm } from "@/features/auth";

export const metadata: Metadata = {
    // Title set to OpenTreasury, feel free to change it whatever your liking
  title: "Log in to OpenTreasury",
};

/**
 * Login page route (/login).
 */
export default function LoginPage() {
  return (
    <AuthSplitLayout eyebrow="Introducing">
      <LoginForm />
    </AuthSplitLayout>
  );
}
