# Diagrams

Visual architecture and data-flow diagrams for OpenTreasury's blockchain transparency layer and Web3 wallet integration.

## 1. Hybrid Blockchain Transparency Architecture

```mermaid
flowchart LR
    User["Citizen / Auditor"] --> WebApp["OpenTreasury Web App (Next.js)"]
    User --> Wallet["Web3 Wallet (MetaMask, Phantom, Coinbase, Rabby, Solflare)"]

    WebApp --> API["API Layer (/api/v1/*)"]
    API --> DB["PostgreSQL + Redis (Fast Indexing & Auth)"]

    Wallet --> Chains["Public Blockchain Networks (Ethereum, Base, Polygon, Arbitrum, Solana)"]
    WebApp --> Chains
    Chains --> Explorer["Public Block Explorers (Etherscan, Basescan, Solscan)"]
    User -. "Independent Verification" .-> Explorer
```

## 2. Multi-Wallet Discovery & Connection Flow

```mermaid
sequenceDiagram
    participant U as User
    participant Nav as Navbar (WalletConnectButton)
    participant P as Web3Provider
    participant B as Browser Extensions (EIP-6963 / Solana)

    P->>B: Dispatch eip6963:requestProvider & inspect Solana providers
    B-->>P: Announce MetaMask, Phantom, Coinbase, Rabby, Solflare, etc.
    U->>Nav: Click "Connect Wallet"
    Nav->>P: openWalletModal()
    U->>P: Select detected wallet (e.g. MetaMask or Phantom)
    alt EVM Wallet
        P->>B: eth_requestAccounts & eth_chainId
        B-->>U: Extension approval prompt
        U-->>B: Approve connection
        B-->>P: Account address, chainId, native balance
    else Solana Wallet
        P->>B: provider.connect()
        B-->>U: Extension approval prompt
        U-->>B: Approve connection
        B-->>P: Public key (Base58 address)
    end
    P-->>Nav: Update connected pill (address, network, explorer link)
```
