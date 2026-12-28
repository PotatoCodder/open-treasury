"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Loader2,
  LogOut,
  RefreshCw,
  Wallet,
} from "lucide-react";

import { useWeb3 } from "../context/Web3Provider";
import { SWITCHABLE_EVM_CHAINS } from "../lib/chains";
import {
  formatWalletAddress,
  getAddressExplorerUrl,
} from "../lib/walletUtils";

interface WalletConnectButtonProps {
  /**
   * Adapts layout for desktop top navigation vs. full-width mobile drawer.
   */
  variant?: "desktop" | "mobile";
  /**
   * Color surface polarity (`"dark"` for navy navbars, `"light"` for white dashboards).
   */
  surface?: "dark" | "light";
  /**
   * Optional callback invoked when the user triggers an action (e.g. to close a mobile drawer).
   */
  onAction?: () => void;
}

/**
 * Navbar Web3 wallet button.
 * Displays a "Connect Wallet" CTA when disconnected and an interactive account
 * pill with address copy, network switcher, explorer link, and disconnect when connected.
 */
export function WalletConnectButton({
  variant = "desktop",
  surface = "dark",
  onAction,
}: WalletConnectButtonProps) {
  const {
    status,
    session,
    openWalletModal,
    disconnectWallet,
    switchEvmChain,
  } = useWeb3();

  const [menuOpen, setMenuOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleCopyAddress = async () => {
    if (!session?.address) {
      return;
    }

    try {
      await navigator.clipboard.writeText(session.address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  };

  const handleOpenModal = () => {
    setMenuOpen(false);
    openWalletModal();
    onAction?.();
  };

  const handleDisconnect = async () => {
    setMenuOpen(false);
    await disconnectWallet();
    onAction?.();
  };

  const isLight = surface === "light";

  // Disconnected or connecting state
  if (!session) {
    const isConnecting = status === "connecting";

    const disconnectedClass = isLight
      ? variant === "mobile"
        ? "flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-[#111B2E]/20 bg-[#111B2E] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#1a2944] disabled:opacity-60"
        : "inline-flex items-center gap-2 rounded-lg border border-[#111B2E]/15 bg-[#111B2E] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-[#1a2944] disabled:opacity-60"
      : variant === "mobile"
        ? "flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-sky-400/35 bg-sky-400/12 px-4 text-sm font-semibold text-white transition-colors hover:bg-sky-400/20 disabled:opacity-60"
        : "inline-flex items-center gap-2 rounded-lg border border-sky-400/35 bg-sky-400/12 px-3.5 py-2 text-sm font-medium text-white transition-all hover:border-sky-300/60 hover:bg-sky-400/20 disabled:opacity-60";

    return (
      <button
        type="button"
        onClick={handleOpenModal}
        disabled={isConnecting}
        className={disconnectedClass}
      >
        {isConnecting ? (
          <Loader2
            className={`h-4 w-4 animate-spin ${isLight ? "text-white" : "text-sky-300"}`}
            aria-hidden="true"
          />
        ) : (
          <Wallet
            className={`h-4 w-4 ${isLight ? "text-white" : "text-sky-300"}`}
            aria-hidden="true"
          />
        )}
        <span>{isConnecting ? "Connecting..." : "Connect Wallet"}</span>
      </button>
    );
  }

  const shortAddress = formatWalletAddress(session.address, 5, 4);
  const explorerUrl = getAddressExplorerUrl(
    session.ecosystem,
    session.address,
    session.chainId
  );

  // Mobile drawer expanded connected card
  if (variant === "mobile") {
    return (
      <div className="rounded-xl border border-white/15 bg-white/[0.04] p-3.5 text-white">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <span className="truncate font-mono text-sm font-medium text-white">
              {shortAddress}
            </span>
          </div>
          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/75 uppercase">
            {session.chainName}
          </span>
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-white/60">
          <span>{session.walletName}</span>
          {session.balanceFormatted !== null && (
            <span className="font-mono text-white/80">
              {session.balanceFormatted} {session.nativeSymbol}
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => void handleCopyAddress()}
            className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/10"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? "Copied" : "Copy"}
          </button>

          <button
            type="button"
            onClick={handleOpenModal}
            className="flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-2.5 text-xs font-medium text-white/85 transition-colors hover:bg-white/10"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            Switch
          </button>
        </div>

        <button
          type="button"
          onClick={() => void handleDisconnect()}
          className="mt-2 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-rose-400/25 bg-rose-500/10 px-3 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Disconnect Wallet
        </button>
      </div>
    );
  }

  // Desktop connected pill + account dropdown
  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        className={
          isLight
            ? "inline-flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-900 shadow-2xs transition-colors hover:border-neutral-300 hover:bg-neutral-50"
            : "inline-flex items-center gap-2 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-2 text-sm font-medium text-white transition-all hover:border-emerald-300/60 hover:bg-emerald-500/15"
        }
      >
        <span
          className={`h-2 w-2 rounded-full ${
            isLight
              ? "bg-emerald-500"
              : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]"
          }`}
        />
        <span
          className={`font-mono text-xs tracking-tight ${
            isLight ? "text-neutral-900" : "text-white"
          }`}
        >
          {shortAddress}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 transition-transform ${
            isLight ? "text-neutral-500" : "text-white/70"
          } ${menuOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {menuOpen && (
        <div
          role="menu"
          className="absolute right-0 z-40 mt-2 w-72 overflow-hidden rounded-2xl border border-white/15 bg-[#0F192B] p-4 text-white shadow-2xl"
        >
          {/* Connected Wallet Summary */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              {session.walletIconUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={session.walletIconUrl}
                  alt={session.walletName}
                  className="h-5 w-5 rounded object-contain"
                />
              ) : (
                <Wallet className="h-4 w-4 text-sky-300" aria-hidden="true" />
              )}
              <span className="truncate text-xs font-semibold text-white">
                {session.walletName}
              </span>
            </div>
            <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white/70 uppercase">
              {session.ecosystem}
            </span>
          </div>

          {/* Address + Balance Box */}
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-white/90">
                {formatWalletAddress(session.address, 8, 6)}
              </span>
              <button
                type="button"
                onClick={() => void handleCopyAddress()}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3 w-3 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span className="text-emerald-300">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-xs">
              <span className="text-white/55">{session.chainName}</span>
              {session.balanceFormatted !== null && (
                <span className="font-mono font-medium text-white">
                  {session.balanceFormatted} {session.nativeSymbol}
                </span>
              )}
            </div>
          </div>

          {/* Quick Network Switcher for EVM wallets */}
          {session.ecosystem === "evm" && (
            <div className="mt-3">
              <span className="font-mono text-[10px] tracking-wider text-white/45 uppercase">
                Switch Network
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {SWITCHABLE_EVM_CHAINS.map((chain) => {
                  const isCurrent = session.chainId === chain.chainIdHex;
                  return (
                    <button
                      key={chain.chainIdHex}
                      type="button"
                      onClick={() => void switchEvmChain(chain.chainIdHex)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                        isCurrent
                          ? "bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/40"
                          : "bg-white/5 text-white/65 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      {chain.shortName}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-3.5 space-y-1 border-t border-white/10 pt-3">
            <a
              href={explorerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span>View on Block Explorer</span>
              <ExternalLink className="h-3.5 w-3.5 text-white/55" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={handleOpenModal}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span>Switch Wallet</span>
              <RefreshCw className="h-3.5 w-3.5 text-white/55" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => void handleDisconnect()}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium text-rose-300 transition-colors hover:bg-rose-500/15"
            >
              <span>Disconnect</span>
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
