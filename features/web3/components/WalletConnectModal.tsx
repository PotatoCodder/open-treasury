"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { useWeb3 } from "../context/Web3Provider";
import type { WalletEcosystem, WalletOption } from "../types/web3.types";

type EcosystemFilter = "all" | WalletEcosystem;

function WalletAvatar({ wallet }: { wallet: WalletOption }) {
  if (wallet.iconUrl) {
    return (
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/5 p-1.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wallet.iconUrl}
          alt={`${wallet.name} icon`}
          className="h-full w-full object-contain"
        />
      </span>
    );
  }

  return (
    <span
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 font-mono text-xs font-bold text-white shadow-inner"
      style={{
        background: `linear-gradient(135deg, ${wallet.accentColor}38 0%, ${wallet.accentColor}14 100%)`,
        borderColor: `${wallet.accentColor}55`,
      }}
      aria-hidden="true"
    >
      {wallet.shortTag}
    </span>
  );
}

/**
 * Accessible, multi-ecosystem Web3 wallet selection modal supporting
 * MetaMask, Phantom (Solana & EVM), Coinbase Wallet, Rabby, Solflare, and other injected wallets.
 */
export function WalletConnectModal() {
  const {
    isModalOpen,
    closeWalletModal,
    wallets,
    connectWallet,
    connectingWalletId,
    session,
    error,
    clearError,
  } = useWeb3();

  const [filter, setFilter] = useState<EcosystemFilter>("all");

  // Close on Escape and prevent background scroll while modal is open
  useEffect(() => {
    if (!isModalOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeWalletModal();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeWalletModal, isModalOpen]);

  const filteredWallets = useMemo(() => {
    if (filter === "all") {
      return wallets;
    }
    return wallets.filter((wallet) => wallet.ecosystem === filter);
  }, [filter, wallets]);

  const installedWallets = useMemo(
    () => filteredWallets.filter((wallet) => wallet.installed),
    [filteredWallets]
  );

  const installableWallets = useMemo(
    () => filteredWallets.filter((wallet) => !wallet.installed),
    [filteredWallets]
  );

  return (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#060B14]/75 p-4 backdrop-blur-md"
          onClick={closeWalletModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="web3-wallet-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-md flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0F192B] text-white shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-sky-400/25 bg-sky-400/10 text-sky-300">
                  <Wallet className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="web3-wallet-modal-title"
                    className="text-base font-semibold tracking-tight text-white"
                  >
                    Connect a Web3 Wallet
                  </h2>
                  <p className="mt-0.5 text-xs text-white/60">
                    Connect with Sui Move wallets, MetaMask, Phantom &amp; more
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeWalletModal}
                aria-label="Close wallet modal"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Ecosystem Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-white/[0.02] px-5 py-2.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "sui", label: "Sui (Move)" },
                  { id: "evm", label: "EVM" },
                  { id: "solana", label: "Solana" },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-white text-[#0F192B]"
                        : "text-white/65 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Wallet List */}
            <div className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-5 py-4">
              {/* Friendly Error Banner */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-400"
                    aria-hidden="true"
                  />
                  <p className="flex-1 leading-relaxed">{error}</p>
                  <button
                    type="button"
                    onClick={clearError}
                    aria-label="Dismiss error"
                    className="rounded p-0.5 text-rose-200/70 transition-colors hover:bg-rose-400/20 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}

              {/* Detected Wallets */}
              {installedWallets.length > 0 && (
                <section aria-label="Detected wallets">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium tracking-wider text-white/50 uppercase">
                      Detected in Browser
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      Ready to connect
                    </span>
                  </div>

                  <div className="space-y-2">
                    {installedWallets.map((wallet) => {
                      const isConnecting = connectingWalletId === wallet.id;
                      const isActive = session?.walletId === wallet.id;

                      return (
                        <button
                          key={wallet.id}
                          type="button"
                          disabled={Boolean(connectingWalletId)}
                          onClick={() => void connectWallet(wallet.id)}
                          className={`group flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
                            isActive
                              ? "border-emerald-400/40 bg-emerald-500/10"
                              : "border-white/10 bg-white/[0.04] hover:border-white/25 hover:bg-white/[0.08]"
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <WalletAvatar wallet={wallet} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="truncate text-sm font-semibold text-white">
                                  {wallet.name}
                                </span>
                                <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-white/70 uppercase">
                                  {wallet.ecosystem}
                                </span>
                              </div>
                              <p className="mt-0.5 truncate text-xs text-white/55">
                                {wallet.description}
                              </p>
                            </div>
                          </div>

                          <div className="shrink-0">
                            {isConnecting ? (
                              <Loader2
                                className="h-4 w-4 animate-spin text-sky-300"
                                aria-label="Connecting"
                              />
                            ) : isActive ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                                <CheckCircle2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Connected
                              </span>
                            ) : (
                              <span className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-white/85 transition-colors group-hover:border-white/30 group-hover:bg-white group-hover:text-[#0F192B]">
                                Connect
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Popular Wallets to Install */}
              {installableWallets.length > 0 && (
                <section aria-label="Installable wallets">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-mono text-[11px] font-medium tracking-wider text-white/50 uppercase">
                      {installedWallets.length > 0
                        ? "More Supported Wallets"
                        : "Popular Wallets"}
                    </span>
                    <span className="text-[11px] text-white/45">
                      Not detected yet
                    </span>
                  </div>

                  <div className="space-y-2">
                    {installableWallets.map((wallet) => (
                      <button
                        key={wallet.id}
                        type="button"
                        onClick={() => void connectWallet(wallet.id)}
                        className="group flex w-full items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.02] px-3.5 py-2.5 text-left transition-colors hover:border-white/20 hover:bg-white/[0.06]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <WalletAvatar wallet={wallet} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="truncate text-sm font-medium text-white/85">
                                {wallet.name}
                              </span>
                              <span className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-white/55 uppercase">
                                {wallet.ecosystem}
                              </span>
                            </div>
                            <p className="mt-0.5 truncate text-xs text-white/45">
                              {wallet.description}
                            </p>
                          </div>
                        </div>

                        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs font-medium text-white/70 transition-colors group-hover:border-white/25 group-hover:text-white">
                          Install
                          <ExternalLink
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Trust Footer */}
            <div className="flex items-center gap-2.5 border-t border-white/10 bg-white/[0.02] px-5 py-3 text-[11px] text-white/55">
              <ShieldCheck
                className="h-4 w-4 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span>
                Non-custodial &amp; read-safe. OpenTreasury never requests your
                private keys or seed phrase.
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
