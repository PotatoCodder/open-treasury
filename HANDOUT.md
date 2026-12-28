# Dashboard + Sui Move Web3 Integration Handout (Disposable)

> **Note:** This is a temporary handoff summary for teammates/partners. Feel free to delete `HANDOUT.md` once everyone has reviewed these changes.

---

## What Was Added

### 1. Light-Surface Wallet Connection in `/dashboard`
- **File:** `features/web3/components/WalletConnectButton.tsx`
- Added an optional `surface?: "dark" | "light"` prop (defaults to `"dark"` so the landing page navbar is untouched).
- Mounted `<WalletConnectButton variant="desktop" surface="light" />` in the top-right header of `features/dashboard/components/DashboardView.tsx` next to `ImportantNotifications`.
- Users can now connect/switch/disconnect their Sui (or EVM/Solana) wallet directly inside `/dashboard`.

### 2. Live On-Chain Sui Treasury Summary & Transparency Events Panel
- **File:** `features/dashboard/components/OnChainTreasuryPanel.tsx`
- **Wired to:**
  - `isSuiTreasuryConfigured()`, `SUI_TREASURY_CONFIG`, `formatMistBalance()`, and `formatWalletAddress()` from `@/features/web3`
  - `useSuiTreasurySummary()` — queries `sui_getObject` for `Treasury` (`balanceSui`, `totalDepositedSui`, `totalAllocatedSui`, `totalDisbursedSui`, `Unallocated` computed via `BigInt`, plus budget/payout/checkpoint counts and a `View on Explorer` link).
  - `useSuiTreasuryEvents(20)` — queries `suix_queryEvents` for `open_treasury::treasury` events (`FundsDeposited`, `BudgetAllocated`, `FundsDisbursed`, `AuditCheckpointRecorded`, `TreasuryCreated`) with filter tabs (`All`, `Deposits`, `Allocations`, `Disbursements`, `Checkpoints`), `View Tx` links, and sanitized `https://` / `ipfs://` audit report links.
- **Unconfigured fallback:** When `NEXT_PUBLIC_SUI_PACKAGE_ID` or `NEXT_PUBLIC_SUI_TREASURY_OBJECT_ID` is not set in `.env.local`, the panel displays a clear setup card instead of empty `0` values or RPC errors.

### 3. Sidebar Navigation Update
- **Files:** `features/dashboard/types/dashboard.types.ts`, `features/dashboard/components/DashboardShell.tsx`, `features/dashboard/index.ts`
- Added `"on-chain"` (`On-Chain Ledger`, `#on-chain`) to `DashboardSectionId` and `NAV_LINKS`.
- Clicking `On-Chain Ledger` in the sidebar smoothly scrolls to the panel and applies the `#111B2E` active border highlight (`ring-2 ring-[#111B2E]`), matching `Analytics`, `Contributions`, and `CeFi Controls`.

---

## How to Test Locally

1. Run the app:
   ```bash
   bun run dev
   ```
2. Open `http://localhost:3000/dashboard`:
   - Without `.env.local` Sui IDs, verify the **Sui Move Contract Not Configured Yet** notice appears cleanly.
   - Click **Connect Wallet** in the top-right to test the light-theme wallet button & modal.
   - Click **On-Chain Ledger** in the left sidebar to verify scroll + active border highlight.
3. Once `contracts/open_treasury` is published to Sui Testnet, add to `.env.local`:
   ```env
   NEXT_PUBLIC_SUI_NETWORK=sui:testnet
   NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
   NEXT_PUBLIC_SUI_TREASURY_OBJECT_ID=0x...
   ```
   and reload `/dashboard` to see live on-chain balances and events.

---

## Full On-Chain Transactions Added (`feat/sui-treasury-transactions`)

### 4. Sui Wallet Standard Signing & Move Transaction Builders
- **Dependency:** Installed `@mysten/sui` (`3.2.0`) and documented in `docs/LIBRARIES.md`.
- **Files:** `features/web3/types/web3.types.ts`, `features/web3/context/Web3Provider.tsx`, `features/web3/lib/suiTreasuryContract.ts`, `features/web3/hooks/useSuiTreasury.ts`, `features/web3/index.ts`
- Added `signAndExecuteSuiTransaction()` to `useWeb3()` supporting Wallet Standard `sui:signAndExecuteTransaction` (with `sui:signAndExecuteTransactionBlock` fallback) and automatic post-tx balance refresh.
- Added exact `parseSuiToMist()` (`BigInt`), `parseHexBytes()`, `fetchSuiAdminCapId()` (`suix_getOwnedObjects` filtered by `AdminCap`), `useSuiAdminCap()`, `useSuiTreasuryMutations()`, and Programmable Transaction builders for:
  - `deposit`
  - `create_allocation`
  - `disburse`
  - `record_audit_checkpoint`

### 5. Interactive Deposit & Admin Operations Modals (`/dashboard`)
- **Files:** `features/dashboard/components/SuiDepositModal.tsx`, `features/dashboard/components/SuiAdminActionsModal.tsx`, `features/dashboard/components/OnChainTreasuryPanel.tsx`
- **Deposit SUI:** Any connected Sui wallet can deposit SUI + public memo; automatically refreshes summary & events and links to the confirmed transaction on Suiscan.
- **Admin Controls (`AdminCap`-gated):** Automatically unlocks when the connected Sui wallet owns `AdminCap`, offering 3 tabs (`Allocate Budget`, `Disburse Funds`, `Audit Checkpoint`) with client-side validation (unallocated cap check, `0x` address format, 32-byte Merkle root + SHA-256 helper, safe `https://` / `ipfs://` URI validation).

