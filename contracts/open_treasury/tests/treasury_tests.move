#[test_only]
module open_treasury::treasury_tests;

use open_treasury::treasury::{Self, AdminCap, Treasury};
use std::string;
use sui::clock;
use sui::coin::{Self, Coin};
use sui::sui::SUI;
use sui::test_scenario as ts;

const ADMIN: address = @0xAD;
const DONOR: address = @0xD0;
const RECIPIENT: address = @0xBE;

fun sample_merkle_root(): vector<u8> {
    x"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
}

#[test]
fun test_full_transparency_lifecycle() {
    let mut scenario = ts::begin(ADMIN);

    // 1. Publish / initialize treasury
    {
        treasury::init_for_testing(scenario.ctx());
    };

    // 2. Public donor deposits 1_000_000_000 MIST (1 SUI)
    scenario.next_tx(DONOR);
    {
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());
        let payment = coin::mint_for_testing<SUI>(1_000_000_000, scenario.ctx());

        treasury::deposit(
            &mut treasury,
            payment,
            string::utf8(b"Q1 Public Infrastructure Grant"),
            &clock,
            scenario.ctx(),
        );

        assert!(treasury::balance_value(&treasury) == 1_000_000_000);
        assert!(treasury::total_deposited(&treasury) == 1_000_000_000);

        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
    };

    // 3. Admin allocates 600_000_000 MIST to Infrastructure
    scenario.next_tx(ADMIN);
    {
        let cap = scenario.take_from_sender<AdminCap>();
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());

        let alloc_id = treasury::create_allocation(
            &cap,
            &mut treasury,
            string::utf8(b"Infrastructure"),
            string::utf8(b"Solar streetlighting phase 1"),
            600_000_000,
            &clock,
            scenario.ctx(),
        );

        assert!(alloc_id == 1);
        assert!(treasury::total_allocated(&treasury) == 600_000_000);
        assert!(treasury::allocation_count(&treasury) == 1);

        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
        scenario.return_to_sender(cap);
    };

    // 4. Admin disburses 250_000_000 MIST to recipient
    scenario.next_tx(ADMIN);
    {
        let cap = scenario.take_from_sender<AdminCap>();
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());

        treasury::disburse(
            &cap,
            &mut treasury,
            1,
            RECIPIENT,
            250_000_000,
            string::utf8(b"Invoice #001 - Materials"),
            sample_merkle_root(),
            &clock,
            scenario.ctx(),
        );

        assert!(treasury::balance_value(&treasury) == 750_000_000);
        assert!(treasury::total_disbursed(&treasury) == 250_000_000);
        assert!(treasury::disbursement_count(&treasury) == 1);

        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
        scenario.return_to_sender(cap);
    };

    // 5. Verify recipient received exact SUI coin
    scenario.next_tx(RECIPIENT);
    {
        let received = scenario.take_from_sender<Coin<SUI>>();
        assert!(coin::value(&received) == 250_000_000);
        scenario.return_to_sender(received);
    };

    // 6. Admin records an immutable audit checkpoint
    scenario.next_tx(ADMIN);
    {
        let cap = scenario.take_from_sender<AdminCap>();
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());

        let cp_id = treasury::record_audit_checkpoint(
            &cap,
            &mut treasury,
            sample_merkle_root(),
            string::utf8(b"ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi"),
            string::utf8(b"Q1 2026 Verified Public Audit Bundle"),
            &clock,
            scenario.ctx(),
        );

        assert!(cp_id == 1);
        assert!(treasury::checkpoint_count(&treasury) == 1);

        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
        scenario.return_to_sender(cap);
    };

    scenario.end();
}

#[test]
#[expected_failure(abort_code = treasury::EExceedsAllocation)]
fun test_disburse_exceeding_allocation_fails() {
    let mut scenario = ts::begin(ADMIN);
    treasury::init_for_testing(scenario.ctx());

    scenario.next_tx(DONOR);
    {
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());
        let payment = coin::mint_for_testing<SUI>(500_000_000, scenario.ctx());
        treasury::deposit(&mut treasury, payment, string::utf8(b"Seed"), &clock, scenario.ctx());
        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
    };

    scenario.next_tx(ADMIN);
    {
        let cap = scenario.take_from_sender<AdminCap>();
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());

        treasury::create_allocation(
            &cap,
            &mut treasury,
            string::utf8(b"Education"),
            string::utf8(b"Library books"),
            100_000_000,
            &clock,
            scenario.ctx(),
        );

        // Attempting to disburse 200M from a 100M allocation must abort
        treasury::disburse(
            &cap,
            &mut treasury,
            1,
            RECIPIENT,
            200_000_000,
            string::utf8(b"Over-budget claim"),
            sample_merkle_root(),
            &clock,
            scenario.ctx(),
        );

        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
        scenario.return_to_sender(cap);
    };

    scenario.end();
}

#[test]
#[expected_failure(abort_code = treasury::EInvalidMerkleRoot)]
fun test_invalid_merkle_root_fails() {
    let mut scenario = ts::begin(ADMIN);
    treasury::init_for_testing(scenario.ctx());

    scenario.next_tx(ADMIN);
    {
        let cap = scenario.take_from_sender<AdminCap>();
        let mut treasury = scenario.take_shared<Treasury>();
        let clock = clock::create_for_testing(scenario.ctx());

        treasury::record_audit_checkpoint(
            &cap,
            &mut treasury,
            b"too-short",
            string::utf8(b"ipfs://invalid"),
            string::utf8(b"Bad root"),
            &clock,
            scenario.ctx(),
        );

        clock::destroy_for_testing(clock);
        ts::return_shared(treasury);
        scenario.return_to_sender(cap);
    };

    scenario.end();
}
