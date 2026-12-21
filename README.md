# OpenTreasury

**OpenTreasury** is a blockchain-backed public financial transparency platform built with Next.js (App Router). By anchoring public treasury records and audit trails on the blockchain, OpenTreasury delivers the true essence of transparency: **immutability, public verifiability, and zero-trust oversight**.

## Key Capabilities

- **Blockchain-Backed Transparency:** Public financial records and checkpoints are designed to be independently verifiable on-chain via public block explorers.
- **Multi-Wallet Web3 Support:** Connect seamlessly from the navbar using **MetaMask**, **Phantom** (Solana & EVM), **Coinbase Wallet**, **Rabby**, **Solflare**, **Brave Wallet**, **Trust Wallet**, and any EIP-6963 compatible browser wallet.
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

- [Blockchain Transparency Architecture](docs/BLOCKCHAIN_TRANSPARENCY.md) — Why OpenTreasury uses the blockchain for transparency and how multi-wallet connectivity works.
- [System Architecture](docs/ARCHITECTURE.md) — Feature-based modular monolith structure and directory layout.
- [Architecture Diagrams](docs/DIAGRAMS.md) — Hybrid blockchain transparency and multi-wallet connection flows.
- [Security Plan](docs/SECURITY_PLAN.md) — Authentication, API hardening, and non-custodial Web3 security controls.
- [Coding Standards](docs/CODING_STANDARDS.md) — Naming, import ordering, and commit conventions.
- [Libraries](docs/LIBRARIES.md) — Installed dependencies and implementation status.
