# Architecture

Open Treasury uses a **Feature-Based Modular Monolith** architecture built on Next.js (App Router).

## Core Principles

1. **Feature Isolation:** Business logic lives inside `features/<feature-name>/`. Each feature owns its own `components/`, `api/`, and `types/`.
2. **Public API Boundary:** Every feature exposes its public surface through `features/<feature-name>/index.ts`. Other features and pages must import from `@/features/<feature-name>` rather than deep-importing internal files.
3. **Shared Primitives:** Cross-cutting UI, layouts, providers, and utilities live at the root (`components/`, `providers/`, `lib/`, `assets/`) and have no dependency on specific features.

## Directory Structure

```text
open-treasury/
├── app/                  # Next.js App Router pages, layouts, and versioned APIs
│   └── api/
│       └── v1/           # Versioned REST endpoints (/api/v1/auth/*, /api/v1/health)
├── features/             # Domain modules (modular monolith)
│   ├── auth/
│   │   ├── api/          # Auth API calls
│   │   ├── components/   # Auth UI components & Zod schemas
│   │   ├── types/        # Auth TypeScript interfaces
│   │   └── index.ts      # Public feature exports
│   └── users/
│       ├── api/
│       ├── components/
│       ├── types/
│       └── index.ts
├── components/           # Global shared components
│   ├── ui/               # Reusable UI primitives (Button, Input, etc.)
│   └── layout/           # App-wide layout shells
├── providers/            # Global React context & state providers
├── lib/                  # Shared utilities and client/server configurations
│   ├── api/              # API response envelopes, Zod validation, rate limiting
│   └── security/         # jose JWTs, scrypt password hashing, cookies, headers
├── assets/               # Static assets (images, icons)
└── docs/                 # Project documentation & security plan
```
