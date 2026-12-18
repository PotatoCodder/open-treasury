# Coding Standards

Keep code clean, predictable, and easy to read.

## 1. Naming Conventions

- **Folders:** `kebab-case` (e.g., `features/auth`, `components/ui`)
- **React Components:** `PascalCase.tsx` (e.g., `LoginForm.tsx`, `UserProfileCard.tsx`)
- **API, Hooks & Utilities:** `camelCase.ts` (e.g., `authApi.ts`, `queryClient.ts`)
- **Types:** `*.types.ts` (e.g., `auth.types.ts`)

## 2. Import Ordering

Group imports in this exact order, separated by a blank line:

1. **External packages** (React, Next.js, third-party libraries)
2. **Internal aliases** (`@/components/...`, `@/features/...`, `@/lib/...`)
3. **Relative imports** (`./...`, `../...`)

```tsx
"use client";

// 1. External packages
import { useQuery } from "@tanstack/react-query";
import { User as UserIcon } from "lucide-react";

// 2. Internal aliases
import { Button } from "@/components/ui/Button";

// 3. Relative imports
import { fetchUserById } from "../api/usersApi";
import type { User } from "../types/users.types";
```

## 3. Comments & Docstrings

- Use JSDoc (`/** ... */`) on exported components, functions, and shared utilities.
- Use inline comments (`// ...`) sparingly to explain **why** something is done, not **what** the code does.

## 4. Standard Tooling

- **Icons:** Use `lucide-react` for all UI icons.
- **Data Fetching:** Use `@tanstack/react-query` for server state, caching, and mutations.

## 5. Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` — new feature or capability
- `fix:` — bug fix
- `docs:` — documentation changes
- `refactor:` — code restructuring without behavior change
- `chore:` — tooling, dependencies, or config updates
