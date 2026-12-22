# Blockchain Transparency Architecture

OpenTreasury anchors its public financial transparency layer directly on the **blockchain** so that treasury allocations, disbursements, and audit trails achieve the true essence of transparency: **immutability, public verifiability, and zero-trust oversight**.

---

## 1. Why Blockchain for Public Transparency?

Traditional transparency portals rely on centralized databases where records can be silently edited, backdated, or taken offline. By anchoring OpenTreasury's transparency layer on-chain:

- **Immutable Audit Trail:** Published treasury allocations, disbursement proofs, and state checkpoints cannot be altered or deleted retroactively.
- **Independent Verification:** Any citizen, auditor, or watchdog can independently verify records on a public block explorer (Etherscan, Basescan, Polygonscan, Solscan) using their own Web3 wallet or node.
- **Cryptographic Accountability:** Official treasury actions can be cryptographically signed by authorized wallets and verified against public governance roles.
- **Zero-Trust Public Access:** Transparency does not depend on trusting a single server or organization—the ledger itself is the source of truth.

---

## 2. Hybrid Architecture (Performance + On-Chain Truth)

OpenTreasury combines fast web UX with verifiable blockchain guarantees:

| Layer | Responsibility | Examples |
| :--- | :--- | :--- |
| **On-Chain Transparency Layer (Sui Move)** | Primary smart contract ledger for deposits, budget allocations, disbursements, and cryptographic audit checkpoints (`contracts/open_treasury/`) | Sui Mainnet / Testnet (`open_treasury::treasury`), plus multi-chain explorer links |
| **Off-Chain Application Layer** | Fast search, filtering, analytics, user accounts, and indexed views of on-chain data | Next.js App Router, PostgreSQL (Prisma), Redis |
| **Web3 Client Layer (`features/web3/`)** | Frictionless, non-custodial wallet connection, Sui RPC contract queries, chain switching, balance display, and explorer deep-linking | Slush (Sui Wallet), Suiet, Phantom (Sui & Solana), MetaMask, Coinbase Wallet, Rabby, Solflare |

---

## 3. Multi-Ecosystem Wallet Integration

To ensure anyone can connect without friction, OpenTreasury supports **Sui (Move)**, **EVM**, and **Solana** ecosystems out of the box with zero mandatory third-party API keys:

### Discovery Standards
1. **Sui Wallet Standard (`wallet-standard:register-wallet`):** Automatically discovers Sui Move wallets including **Slush (Sui Wallet)**, **Suiet**, **Phantom (Sui)**, **Nightly**, and **Ethos** to interact directly with `open_treasury::treasury`. See [CONTRACT.md](./CONTRACT.md) for the full Sui Move smart contract specification.
2. **EIP-6963 (Multi Injected Provider Discovery):** Automatically detects modern EVM browser extensions (MetaMask, Phantom EVM, Coinbase Wallet, Rabby, Brave Wallet, Trust Wallet, OKX, Rainbow, etc.) without `window.ethereum` provider collisions.
3. **Legacy `window.ethereum` Fallback:** Gracefully detects older injected EVM wallets and multi-provider arrays.
4. **Native Solana Providers:** Detects injected Solana wallets including **Phantom** (`window.phantom.solana`), **Solflare** (`window.solflare`), **Backpack** (`window.backpack`), and **Coinbase Solana**.

### User Experience Highlights
- **1-Click Detection:** Installed browser wallets automatically surface at the top of the modal with a `Detected` indicator.
- **Ecosystem Filtering:** Users can browse `All Wallets`, `EVM (Ethereum & L2)`, or `Solana`.
- **Guided Onboarding:** Wallets that are not yet installed remain visible under *Popular Wallets* with direct links to official download pages.
- **Silent Auto-Reconnect:** Returning users reconnect automatically via `eth_accounts` / `connect({ onlyIfTrusted: true })` without intrusive popups.
- **Live Account Controls:** Connected users can copy their address, switch EVM networks, inspect native balances, jump straight to a block explorer, switch wallets, or disconnect from the navbar.

---

## 4. Non-Custodial Security Model

- OpenTreasury **never** requests, accesses, or stores private keys or seed phrases.
- Connecting a wallet in the navbar is **read-safe** and only exposes the user's public wallet address and active network.
- Any future on-chain write operations (such as signing attestations, governance votes, or SIWE/SIWS authentication) will require explicit user confirmation inside the user's wallet extension.
