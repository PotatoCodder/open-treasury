import type { Transaction } from "@mysten/sui/transactions";

/**
 * Supported blockchain ecosystems for wallet connections.
 */
export type WalletEcosystem = "sui" | "evm" | "solana";

/**
 * High-level connection lifecycle states.
 */
export type WalletConnectionStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error";

/**
 * Minimal EIP-1193 provider interface exposed by injected EVM wallets.
 */
export interface Eip1193Provider {
  isMetaMask?: boolean;
  isCoinbaseWallet?: boolean;
  isPhantom?: boolean;
  isRabby?: boolean;
  isBraveWallet?: boolean;
  isTrust?: boolean;
  isOkxWallet?: boolean;
  providers?: Eip1193Provider[];
  request: (args: {
    method: string;
    params?: unknown[] | Record<string, unknown>;
  }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (
    event: string,
    listener: (...args: unknown[]) => void
  ) => void;
}

/**
 * EIP-6963 provider metadata announced by modern EVM browser wallets.
 */
export interface Eip6963ProviderInfo {
  uuid: string;
  name: string;
  icon: string;
  rdns: string;
}

/**
 * EIP-6963 announcement payload.
 */
export interface Eip6963ProviderDetail {
  info: Eip6963ProviderInfo;
  provider: Eip1193Provider;
}

/**
 * Minimal Solana injected wallet provider interface (Phantom, Solflare, Backpack, etc.).
 */
export interface SolanaInjectedProvider {
  isPhantom?: boolean;
  isSolflare?: boolean;
  isBackpack?: boolean;
  isCoinbaseWallet?: boolean;
  isConnected?: boolean;
  publicKey?: {
    toBase58?: () => string;
    toString: () => string;
  } | null;
  connect: (options?: {
    onlyIfTrusted?: boolean;
  }) => Promise<{
    publicKey: {
      toBase58?: () => string;
      toString: () => string;
    };
  }>;
  disconnect: () => Promise<void>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  off?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (
    event: string,
    listener: (...args: unknown[]) => void
  ) => void;
}

/**
 * Minimal Wallet Standard account shape exposed by Sui wallets.
 */
export interface SuiWalletAccount {
  address: string;
  chains?: readonly string[];
  label?: string;
  publicKey?: Uint8Array;
}

/**
 * Result returned after signing and executing a Sui transaction via a browser wallet.
 */
export interface SuiTransactionExecutionResult {
  digest: string;
  explorerTxUrl: string;
}

/**
 * Minimal Wallet Standard interface for Sui browser wallets
 * (Slush / Sui Wallet, Suiet, Phantom Sui, Nightly, Ethos, Martian, etc.).
 */
export interface SuiWalletStandardProvider {
  name: string;
  icon?: string;
  chains: readonly string[];
  accounts: readonly SuiWalletAccount[];
  features: {
    "standard:connect"?: {
      connect: (input?: {
        silent?: boolean;
      }) => Promise<{ accounts: readonly SuiWalletAccount[] }>;
    };
    "standard:disconnect"?: {
      disconnect: () => Promise<void>;
    };
    "standard:events"?: {
      on: (
        event: "change",
        listener: (properties: {
          accounts?: readonly SuiWalletAccount[];
          chains?: readonly string[];
        }) => void
      ) => () => void;
    };
    "sui:signAndExecuteTransaction"?: {
      signAndExecuteTransaction: (input: {
        transaction: Transaction;
        account: SuiWalletAccount;
        chain: `${string}:${string}`;
      }) => Promise<{ digest: string; effects?: unknown }>;
    };
    "sui:signAndExecuteTransactionBlock"?: {
      signAndExecuteTransactionBlock: (input: {
        transactionBlock: Transaction;
        account: SuiWalletAccount;
        chain: `${string}:${string}`;
      }) => Promise<{ digest: string; effects?: unknown }>;
    };
  };
}

/**
 * Unified wallet descriptor rendered in the Connect Wallet modal.
 */
export interface WalletOption {
  id: string;
  name: string;
  ecosystem: WalletEcosystem;
  rdns?: string;
  iconUrl?: string;
  accentColor: string;
  shortTag: string;
  installed: boolean;
  installUrl: string;
  description: string;
  suiProvider?: SuiWalletStandardProvider;
  evmProvider?: Eip1193Provider;
  solanaProvider?: SolanaInjectedProvider;
}

/**
 * Metadata for an EVM chain supported by the network switcher.
 */
export interface EvmChainConfig {
  chainIdHex: string;
  chainIdDecimal: number;
  name: string;
  shortName: string;
  nativeSymbol: string;
  explorerBaseUrl: string;
  isTestnet?: boolean;
}

/**
 * Active connected wallet session.
 */
export interface ConnectedWalletSession {
  walletId: string;
  walletName: string;
  walletIconUrl?: string;
  ecosystem: WalletEcosystem;
  address: string;
  chainId: string;
  chainName: string;
  nativeSymbol: string;
  balanceFormatted: string | null;
}

/**
 * Public context value exposed by `useWeb3()`.
 */
export interface Web3ContextValue {
  status: WalletConnectionStatus;
  session: ConnectedWalletSession | null;
  error: string | null;
  wallets: WalletOption[];
  isModalOpen: boolean;
  connectingWalletId: string | null;
  openWalletModal: () => void;
  closeWalletModal: () => void;
  connectWallet: (walletId: string) => Promise<void>;
  disconnectWallet: () => Promise<void>;
  switchEvmChain: (chainIdHex: string) => Promise<void>;
  signAndExecuteSuiTransaction: (
    transaction: Transaction
  ) => Promise<SuiTransactionExecutionResult>;
  clearError: () => void;
}
