# Smart Contract Specification (`open_treasury::treasury`)

OpenTreasury uses **Sui Move** (Move 2024 edition) as its on-chain transparency ledger. Every public deposit, budget allocation, disbursement, and audit checkpoint is stored on Sui and emitted as an immutable event for zero-trust public verification.

- **Package Path:** `contracts/open_treasury/`
- **Module:** `open_treasury::treasury`
- **Language:** Sui Move (`edition = "2024"`)
- **Primary Asset:** Native `SUI` (`0x2::sui::SUI`, denominated in MIST where `1 SUI = 10^9 MIST`)

---

## 1. Object Model & Access Control

Sui's object-centric capability model enforces strict separation between public transparency and administrative authority:

| Object / Struct | Ownership | Abilities | Purpose |
| :--- | :--- | :--- | :--- |
| `AdminCap` | Owned (Deployer / Multisig) | `key, store` | Capability required to allocate budgets, execute disbursements, and record audit checkpoints |
| `Treasury` | Shared Object | `key` | Publicly readable ledger holding `Balance<SUI>`, cumulative counters, `allocations` table, and `checkpoints` table |
| `BudgetAllocation` | Stored in `Treasury.allocations` | `store, copy, drop` | Earmarked budget category with `allocated_amount`, `disbursed_amount`, timestamp, and `active` flag |
| `AuditCheckpoint` | Stored in `Treasury.checkpoints` | `store, copy, drop` | Immutable 32-byte Merkle root + public report URI (`ipfs://` / `https://`) anchoring off-chain receipts |

---

## 2. Public Functions

### Write Operations

| Function | Access | Parameters | Behavior & Invariants |
| :--- | :--- | :--- | :--- |
| `deposit` | Public (Anyone) | `treasury`, `payment: Coin<SUI>`, `memo: String`, `clock` | Rejects zero-value coins (`EZeroAmount`), joins SUI into `Treasury.balance`, increments `total_deposited`, emits `FundsDeposited`. |
| `create_allocation` | `AdminCap` | `_cap`, `treasury`, `category`, `description`, `amount`, `clock` | Ensures `amount > 0` and `amount <= (total_deposited - total_allocated)`. Stores `BudgetAllocation`, emits `BudgetAllocated`, returns `allocation_id`. |
| `disburse` | `AdminCap` | `_cap`, `treasury`, `allocation_id`, `recipient`, `amount`, `purpose`, `receipt_hash`, `clock` | Verifies active allocation, sufficient treasury balance, and remaining allocation budget. Transfers `Coin<SUI>` directly to `recipient` and emits `FundsDisbursed`. |
| `record_audit_checkpoint` | `AdminCap` | `_cap`, `treasury`, `merkle_root`, `report_uri`, `summary`, `clock` | Enforces 32-byte `merkle_root` (`EInvalidMerkleRoot`). Stores `AuditCheckpoint`, emits `AuditCheckpointRecorded`, returns `checkpoint_id`. |

### Read-Only Accessors

- `balance_value(treasury)` — Current SUI balance in MIST
- `total_deposited(treasury)` — Cumulative SUI deposited in MIST
- `total_allocated(treasury)` — Cumulative SUI allocated across budgets
- `total_disbursed(treasury)` — Cumulative SUI disbursed to recipients
- `allocation_count(treasury)` / `disbursement_count(treasury)` / `checkpoint_count(treasury)`
- `get_allocation(treasury, allocation_id)` / `get_checkpoint(treasury, checkpoint_id)`

---

## 3. On-Chain Transparency Events

All state transitions emit structured Sui events queryable via `suix_queryEvents` and viewable on Suiscan / SuiVision:

- **`TreasuryCreated`** — `{ treasury_id, admin }`
- **`FundsDeposited`** — `{ treasury_id, depositor, amount, memo, timestamp_ms }`
- **`BudgetAllocated`** — `{ treasury_id, allocation_id, category, description, amount, allocated_by, timestamp_ms }`
- **`FundsDisbursed`** — `{ treasury_id, disbursement_id, allocation_id, recipient, amount, purpose, receipt_hash, disbursed_by, timestamp_ms }`
- **`AuditCheckpointRecorded`** — `{ treasury_id, checkpoint_id, merkle_root, report_uri, summary, recorded_by, timestamp_ms }`

---

## 4. Error Codes

| Code | Constant | Trigger Condition |
| :--- | :--- | :--- |
| `0` | `EZeroAmount` | Deposit, allocation, or disbursement amount is `0` |
| `1` | `EInsufficientBalance` | Treasury balance is lower than requested disbursement |
| `2` | `EInsufficientUnallocatedFunds` | Allocation exceeds `total_deposited - total_allocated` |
| `3` | `EAllocationNotFound` | Referenced `allocation_id` or `checkpoint_id` does not exist |
| `4` | `EAllocationInactive` | Target allocation has been deactivated |
| `5` | `EExceedsAllocation` | Disbursement exceeds remaining unspent allocation budget |
| `6` | `EInvalidMerkleRoot` | `merkle_root` byte length is not exactly `32` bytes |

---

## 5. Build, Test & Deployment

### Build & Unit Tests

```bash
sui move build --path contracts/open_treasury
sui move test --path contracts/open_treasury
```

### Publish to Sui Testnet

```bash
sui client switch --env testnet
sui client publish contracts/open_treasury --gas-budget 100000000
```

### Frontend Configuration

After publishing, record the published **Package ID** and shared **Treasury Object ID** in `.env`:

```env
NEXT_PUBLIC_SUI_NETWORK=sui:testnet
NEXT_PUBLIC_SUI_PACKAGE_ID=0x...
NEXT_PUBLIC_SUI_TREASURY_OBJECT_ID=0x...
```

The frontend client in `features/web3/lib/suiTreasuryContract.ts` and React Query hooks in `features/web3/hooks/useSuiTreasury.ts` automatically connect to these IDs to display live on-chain balances and transparency events.
