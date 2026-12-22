# Architecture

Open Treasury uses a **Feature-Based Modular Monolith** architecture built on Next.js (App Router), backed by a **Blockchain Transparency Layer** for verifiable, immutable public financial records.

## Core Principles

1. **Feature Isolation:** Business logic lives inside `features/<feature-name>/`. Each feature owns its own `components/`, `api/`, `lib/`, and `types/`.
2. **Public API Boundary:** Every feature exposes its public surface through `features/<feature-name>/index.ts`. Other features and pages must import from `@/features/<feature-name>` rather than deep-importing internal files.
3. **Shared Primitives:** Cross-cutting UI, layouts, providers, and utilities live at the root (`components/`, `providers/`, `lib/`, `assets/`) and have no dependency on specific features.
4. **Blockchain-Backed Transparency:** Public treasury records and audit checkpoints are anchored on-chain so any user can independently verify data via their Web3 wallet or a public block explorer. See [BLOCKCHAIN_TRANSPARENCY.md](./BLOCKCHAIN_TRANSPARENCY.md) for details.

## Directory Structure

```text
open-treasury/
├── app/                  # Next.js App Router pages, layouts, and versioned APIs
│   └── api/
│       └── v1/           # Versioned REST endpoints (/api/v1/auth/*, /api/v1/health)
├── contracts/            # On-chain Sui Move smart contracts
│   └── open_treasury/    # open_treasury::treasury Move 2024 package & unit tests
├── features/             # Domain modules (modular monolith)
│   ├── auth/
│   │   ├── api/          # Auth API calls
│   │   ├── components/   # Auth UI components & Zod schemas
│   │   ├── types/        # Auth TypeScript interfaces
│   │   └── index.ts      # Public feature exports
│   ├── landing-page/     # Public landing page & navbar
│   ├── users/
│   │   ├── api/
│   │   ├── components/
│   │   ├── types/
│   │   └── index.ts
│   └── web3/             # Multi-ecosystem Web3 wallet & Sui Move contract integration
│       ├── components/   # WalletConnectButton, WalletConnectModal
│       ├── context/      # Web3Provider (Sui Wallet Standard, EIP-6963, Solana)
│       ├── hooks/        # React Query hooks for live Sui Treasury state & events
│       ├── lib/          # Sui contract RPC client, wallet discovery, chain metadata
│       ├── types/        # Web3 TypeScript interfaces
│       └── index.ts      # Public feature exports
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
