# OpenTreasury

**OpenTreasury** is a blockchain-backed public financial transparency platform built with Next.js (App Router). By anchoring public treasury records and audit trails on the blockchain, OpenTreasury delivers the true essence of transparency: **immutability, public verifiability, and zero-trust oversight**.

## Key Capabilities

- **Sui Move Smart Contract:** Immutable on-chain treasury ledger (`contracts/open_treasury/`) handling public deposits, budget allocations, disbursements, and Merkle audit checkpoints.
- **Multi-Wallet Web3 Support:** Connect seamlessly from the navbar using **Slush (Sui Wallet)**, **Suiet**, **MetaMask**, **Phantom** (Sui, Solana & EVM), **Coinbase Wallet**, **Rabby**, **Solflare**, **Brave Wallet**, and other standard browser wallets.
- **Modular Monolith Architecture:** Feature-isolated Next.js App Router codebase with strict public module boundaries (`features/*`).

## Getting Started

Run the development server:

```bash
bun dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser and click **Connect Wallet** in the navigation bar to connect MetaMask, Phantom, or another supported Web3 wallet.

## Documentation

- [Smart Contract Specification (Sui Move)](docs/CONTRACT.md) — `open_treasury::treasury` objects, entry functions, events, error codes, and deployment guide.
- [Blockchain Transparency Architecture](docs/BLOCKCHAIN_TRANSPARENCY.md) — Why OpenTreasury uses the blockchain for transparency and how multi-wallet connectivity works.
- [System Architecture](docs/ARCHITECTURE.md) — Feature-based modular monolith structure and directory layout.
- [Architecture Diagrams](docs/DIAGRAMS.md) — Hybrid blockchain transparency and multi-wallet connection flows.
- [Security Plan](docs/SECURITY_PLAN.md) — Authentication, API hardening, and non-custodial Web3 security controls.
- [Coding Standards](docs/CODING_STANDARDS.md) — Naming, import ordering, and commit conventions.
- [Libraries](docs/LIBRARIES.md) — Installed dependencies and implementation status.
