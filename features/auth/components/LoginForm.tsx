"use client";

import { LogIn } from "lucide-react";

import { Button } from "@/components/ui/Button";

/**
 * Sample login form component for the auth feature.
 */
export function LoginForm() {
  return (
    <form
      className="flex flex-col gap-4 rounded-lg border p-6"
      onSubmit={(e) => e.preventDefault()}
    >
      <h2 className="text-lg font-semibold">Sign In</h2>
      <Button type="submit">
        <LogIn className="h-4 w-4" />
        <span>Continue</span>
      </Button>
    </form>
  );
}
