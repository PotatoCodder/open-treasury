import { User as UserIcon } from "lucide-react";

import type { User } from "../types/users.types";

interface UserProfileCardProps {
  user: User;
}

/**
 * Displays basic user profile information.
 */
export function UserProfileCard({ user }: UserProfileCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border p-4">
      <UserIcon className="h-5 w-5 text-neutral-500" />
      <div>
        <p className="font-medium">{user.name}</p>
        <p className="text-sm text-neutral-500">{user.email}</p>
      </div>
    </div>
  );
}
