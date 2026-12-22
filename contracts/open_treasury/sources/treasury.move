/// OpenTreasury — Public Financial Transparency Smart Contract on Sui Move.
///
/// Anchors public treasury deposits, budget allocations, disbursements, and
/// cryptographic audit checkpoints on-chain so any citizen or auditor can
/// independently verify public funds without trusting a centralized server.
module open_treasury::treasury;

use std::string::{Self, String};
use sui::balance::{Self, Balance};
use sui::clock::{Self, Clock};
use sui::coin::{Self, Coin};
use sui::event;
use sui::sui::SUI;
use sui::table::{Self, Table};

// === Error Codes ===

const EZeroAmount: u64 = 0;
const EInsufficientBalance: u64 = 1;
const EInsufficientUnallocatedFunds: u64 = 2;
const EAllocationNotFound: u64 = 3;
const EAllocationInactive: u64 = 4;
const EExceedsAllocation: u64 = 5;
const EInvalidMerkleRoot: u64 = 6;

// === Capabilities & Objects ===

/// Capability granted to the treasury administrator at package publish time.
/// Required for budget allocations, disbursements, and audit checkpoints.
public struct AdminCap has key, store {
    id: UID,
}

/// Shared public treasury holding SUI funds and transparent accounting tables.
public struct Treasury has key {
    id: UID,
    name: String,
    balance: Balance<SUI>,
    total_deposited: u64,
    total_allocated: u64,
    total_disbursed: u64,
    allocation_count: u64,
    disbursement_count: u64,
    checkpoint_count: u64,
    allocations: Table<u64, BudgetAllocation>,
    checkpoints: Table<u64, AuditCheckpoint>,
}

/// Represents a public budget allocation earmarked for a specific category.
public struct BudgetAllocation has store, copy, drop {
    id: u64,
    category: String,
    description: String,
    allocated_amount: u64,
    disbursed_amount: u64,
    created_at_ms: u64,
    active: bool,
}

/// Cryptographic checkpoint anchoring off-chain receipts/reports on-chain.
public struct AuditCheckpoint has store, copy, drop {
    id: u64,
    merkle_root: vector<u8>,
    report_uri: String,
    summary: String,
    recorded_at_ms: u64,
    recorded_by: address,
}

// === Events ===

public struct TreasuryCreated has copy, drop {
    treasury_id: ID,
    admin: address,
}

public struct FundsDeposited has copy, drop {
    treasury_id: ID,
    depositor: address,
    amount: u64,
    memo: String,
    timestamp_ms: u64,
}

public struct BudgetAllocated has copy, drop {
    treasury_id: ID,
    allocation_id: u64,
    category: String,
    description: String,
    amount: u64,
    allocated_by: address,
    timestamp_ms: u64,
}

public struct FundsDisbursed has copy, drop {
    treasury_id: ID,
    disbursement_id: u64,
    allocation_id: u64,
    recipient: address,
    amount: u64,
    purpose: String,
    receipt_hash: vector<u8>,
    disbursed_by: address,
    timestamp_ms: u64,
}

public struct AuditCheckpointRecorded has copy, drop {
    treasury_id: ID,
    checkpoint_id: u64,
    merkle_root: vector<u8>,
    report_uri: String,
    summary: String,
    recorded_by: address,
    timestamp_ms: u64,
}

// === Initializer ===

/// Initializes the shared `Treasury` object and transfers `AdminCap` to the deployer.
fun init(ctx: &mut TxContext) {
    let admin = ctx.sender();

    let cap = AdminCap {
        id: object::new(ctx),
    };

    let treasury = Treasury {
        id: object::new(ctx),
        name: string::utf8(b"OpenTreasury Public Ledger"),
        balance: balance::zero<SUI>(),
        total_deposited: 0,
        total_allocated: 0,
        total_disbursed: 0,
        allocation_count: 0,
        disbursement_count: 0,
        checkpoint_count: 0,
        allocations: table::new(ctx),
        checkpoints: table::new(ctx),
    };

    event::emit(TreasuryCreated {
        treasury_id: object::id(&treasury),
        admin,
    });

    transfer::transfer(cap, admin);
    transfer::share_object(treasury);
}

// === Public Write Functions ===

/// Publicly deposits SUI into the shared treasury with an immutable memo.
public fun deposit(
    treasury: &mut Treasury,
    payment: Coin<SUI>,
    memo: String,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    let amount = coin::value(&payment);
    assert!(amount > 0, EZeroAmount);

    let coin_balance = coin::into_balance(payment);
    balance::join(&mut treasury.balance, coin_balance);
    treasury.total_deposited = treasury.total_deposited + amount;

    event::emit(FundsDeposited {
        treasury_id: object::id(treasury),
        depositor: ctx.sender(),
        amount,
        memo,
        timestamp_ms: clock::timestamp_ms(clock),
    });
}

/// Allocates a portion of unallocated treasury funds to a transparent public budget category.
public fun create_allocation(
    _cap: &AdminCap,
    treasury: &mut Treasury,
    category: String,
    description: String,
    amount: u64,
    clock: &Clock,
    ctx: &TxContext,
): u64 {
    assert!(amount > 0, EZeroAmount);

    let unallocated = treasury.total_deposited - treasury.total_allocated;
    assert!(amount <= unallocated, EInsufficientUnallocatedFunds);

    let allocation_id = treasury.allocation_count + 1;
    let timestamp_ms = clock::timestamp_ms(clock);

    let allocation = BudgetAllocation {
        id: allocation_id,
        category,
        description,
        allocated_amount: amount,
        disbursed_amount: 0,
        created_at_ms: timestamp_ms,
        active: true,
    };

    table::add(&mut treasury.allocations, allocation_id, allocation);
    treasury.allocation_count = allocation_id;
    treasury.total_allocated = treasury.total_allocated + amount;

    event::emit(BudgetAllocated {
        treasury_id: object::id(treasury),
        allocation_id,
        category,
        description,
        amount,
        allocated_by: ctx.sender(),
        timestamp_ms,
    });

    allocation_id
}

/// Disburses SUI from an active budget allocation directly to a recipient with a receipt hash.
public fun disburse(
    _cap: &AdminCap,
    treasury: &mut Treasury,
    allocation_id: u64,
    recipient: address,
    amount: u64,
    purpose: String,
    receipt_hash: vector<u8>,
    clock: &Clock,
    ctx: &mut TxContext,
) {
    assert!(amount > 0, EZeroAmount);
    assert!(balance::value(&treasury.balance) >= amount, EInsufficientBalance);
    assert!(table::contains(&treasury.allocations, allocation_id), EAllocationNotFound);

    let allocation = table::borrow_mut(&mut treasury.allocations, allocation_id);
    assert!(allocation.active, EAllocationInactive);

    let remaining = allocation.allocated_amount - allocation.disbursed_amount;
    assert!(amount <= remaining, EExceedsAllocation);

    allocation.disbursed_amount = allocation.disbursed_amount + amount;
    treasury.total_disbursed = treasury.total_disbursed + amount;
    treasury.disbursement_count = treasury.disbursement_count + 1;

    let payout_balance = balance::split(&mut treasury.balance, amount);
    let payout_coin = coin::from_balance(payout_balance, ctx);
    transfer::public_transfer(payout_coin, recipient);

    event::emit(FundsDisbursed {
        treasury_id: object::id(treasury),
        disbursement_id: treasury.disbursement_count,
        allocation_id,
        recipient,
        amount,
        purpose,
        receipt_hash,
        disbursed_by: ctx.sender(),
        timestamp_ms: clock::timestamp_ms(clock),
    });
}

/// Anchors a 32-byte Merkle root and public report URI as an immutable audit checkpoint.
public fun record_audit_checkpoint(
    _cap: &AdminCap,
    treasury: &mut Treasury,
    merkle_root: vector<u8>,
    report_uri: String,
    summary: String,
    clock: &Clock,
    ctx: &TxContext,
): u64 {
    assert!(vector::length(&merkle_root) == 32, EInvalidMerkleRoot);

    let checkpoint_id = treasury.checkpoint_count + 1;
    let timestamp_ms = clock::timestamp_ms(clock);
    let recorded_by = ctx.sender();

    let checkpoint = AuditCheckpoint {
        id: checkpoint_id,
        merkle_root,
        report_uri,
        summary,
        recorded_at_ms: timestamp_ms,
        recorded_by,
    };

    table::add(&mut treasury.checkpoints, checkpoint_id, checkpoint);
    treasury.checkpoint_count = checkpoint_id;

    event::emit(AuditCheckpointRecorded {
        treasury_id: object::id(treasury),
        checkpoint_id,
        merkle_root,
        report_uri,
        summary,
        recorded_by,
        timestamp_ms,
    });

    checkpoint_id
}

// === Public Read-Only Accessors ===

public fun balance_value(treasury: &Treasury): u64 {
    balance::value(&treasury.balance)
}

public fun total_deposited(treasury: &Treasury): u64 {
    treasury.total_deposited
}

public fun total_allocated(treasury: &Treasury): u64 {
    treasury.total_allocated
}

public fun total_disbursed(treasury: &Treasury): u64 {
    treasury.total_disbursed
}

public fun allocation_count(treasury: &Treasury): u64 {
    treasury.allocation_count
}

public fun disbursement_count(treasury: &Treasury): u64 {
    treasury.disbursement_count
}

public fun checkpoint_count(treasury: &Treasury): u64 {
    treasury.checkpoint_count
}

public fun get_allocation(treasury: &Treasury, allocation_id: u64): BudgetAllocation {
    assert!(table::contains(&treasury.allocations, allocation_id), EAllocationNotFound);
    *table::borrow(&treasury.allocations, allocation_id)
}

public fun get_checkpoint(treasury: &Treasury, checkpoint_id: u64): AuditCheckpoint {
    assert!(table::contains(&treasury.checkpoints, checkpoint_id), EAllocationNotFound);
    *table::borrow(&treasury.checkpoints, checkpoint_id)
}

// === Test Helpers ===

#[test_only]
public fun init_for_testing(ctx: &mut TxContext) {
    init(ctx);
}
