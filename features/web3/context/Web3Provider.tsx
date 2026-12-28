"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Transaction } from "@mysten/sui/transactions";

import {
  getEvmChainInfo,
  getSuiNetworkInfo,
  normalizeChainId,
} from "../lib/chains";
import { buildWalletOptions } from "../lib/walletDiscovery";
import {
  formatMistBalance,
  formatWeiBalance,
  getFriendlyWalletError,
} from "../lib/walletUtils";
import type {
  ConnectedWalletSession,
  Eip1193Provider,
  Eip6963ProviderDetail,
  SolanaInjectedProvider,
  SuiTransactionExecutionResult,
  SuiWalletAccount,
  SuiWalletStandardProvider,
  WalletConnectionStatus,
  WalletOption,
  Web3ContextValue,
} from "../types/web3.types";

const STORAGE_KEY = "open_treasury_last_wallet_id";
const emptySubscribe = () => () => {};

const Web3Context = createContext<Web3ContextValue | null>(null);

interface Web3ProviderProps {
  children: ReactNode;
}

/**
 * Global Web3 wallet provider supporting EIP-6963 multi-provider EVM wallets
 * (MetaMask, Coinbase, Rabby, Brave, Phantom EVM, etc.) and native Solana wallets
 * (Phantom, Solflare, Backpack).
 */
export function Web3Provider({ children }: Web3ProviderProps) {
  const [eip6963Providers, setEip6963Providers] = useState<
    Eip6963ProviderDetail[]
  >([]);
  const [suiWallets, setSuiWallets] = useState<SuiWalletStandardProvider[]>([]);
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [status, setStatus] = useState<WalletConnectionStatus>("disconnected");
  const [session, setSession] = useState<ConnectedWalletSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [connectingWalletId, setConnectingWalletId] = useState<string | null>(
    null
  );

  const activeSuiProviderRef = useRef<SuiWalletStandardProvider | null>(null);
  const activeSuiAccountRef = useRef<SuiWalletAccount | null>(null);
  const activeEvmProviderRef = useRef<Eip1193Provider | null>(null);
  const activeSolanaProviderRef = useRef<SolanaInjectedProvider | null>(null);
  const hasAttemptedAutoReconnectRef = useRef(false);

  // Discover EIP-6963 EVM providers and Sui Wallet Standard providers on mount
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleEip6963Announce = (event: Event) => {
      const customEvent = event as CustomEvent<Eip6963ProviderDetail>;
      const detail = customEvent.detail;
      if (!detail?.info?.uuid || !detail?.provider) {
        return;
      }

      setEip6963Providers((prev) => {
        if (
          prev.some(
            (item) =>
              item.info.uuid === detail.info.uuid ||
              (detail.info.rdns && item.info.rdns === detail.info.rdns)
          )
        ) {
          return prev;
        }
        return [...prev, detail];
      });
    };

    const registerSuiWallet = (wallet: unknown) => {
      const candidate = wallet as Partial<SuiWalletStandardProvider> | null;
      if (
        !candidate?.name ||
        !Array.isArray(candidate.chains) ||
        !candidate.chains.some(
          (chain) => typeof chain === "string" && chain.startsWith("sui:")
        ) ||
        !candidate.features?.["standard:connect"]
      ) {
        return;
      }

      const validWallet = candidate as SuiWalletStandardProvider;
      setSuiWallets((prev) => {
        if (prev.some((item) => item.name === validWallet.name)) {
          return prev;
        }
        return [...prev, validWallet];
      });
    };

    const handleWalletStandardRegister = (event: Event) => {
      const customEvent = event as CustomEvent<{
        register?: (...wallets: unknown[]) => void;
      }>;
      if (typeof customEvent.detail === "function") {
        (customEvent.detail as (api: { register: (...w: unknown[]) => void }) => void)({
          register: (...discovered) => {
            for (const wallet of discovered) {
              registerSuiWallet(wallet);
            }
          },
        });
      }
    };

    window.addEventListener("eip6963:announceProvider", handleEip6963Announce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));

    window.addEventListener(
      "wallet-standard:register-wallet",
      handleWalletStandardRegister
    );
    window.dispatchEvent(
      new CustomEvent("wallet-standard:app-ready", {
        detail: {
          register: (...discovered: unknown[]) => {
            for (const wallet of discovered) {
              registerSuiWallet(wallet);
            }
            return () => {};
          },
        },
      })
    );

    return () => {
      window.removeEventListener(
        "eip6963:announceProvider",
        handleEip6963Announce
      );
      window.removeEventListener(
        "wallet-standard:register-wallet",
        handleWalletStandardRegister
      );
    };
  }, []);

  const wallets = useMemo<WalletOption[]>(() => {
    if (!isHydrated) {
      return [];
    }
    return buildWalletOptions(eip6963Providers, suiWallets);
  }, [eip6963Providers, isHydrated, suiWallets]);

  const fetchEvmBalance = useCallback(
    async (
      provider: Eip1193Provider,
      address: string
    ): Promise<string | null> => {
      try {
        const balanceHex = (await provider.request({
          method: "eth_getBalance",
          params: [address, "latest"],
        })) as string;
        return typeof balanceHex === "string"
          ? formatWeiBalance(balanceHex)
          : null;
      } catch {
        return null;
      }
    },
    []
  );

  const fetchSuiBalance = useCallback(
    async (address: string, chainId: string): Promise<string | null> => {
      try {
        const network = getSuiNetworkInfo(chainId);
        const res = await fetch(network.rpcUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            id: 1,
            method: "suix_getBalance",
            params: [address, "0x2::sui::SUI"],
          }),
        });
        if (!res.ok) {
          return null;
        }
        const json = (await res.json()) as {
          result?: { totalBalance?: string };
        };
        return json.result?.totalBalance
          ? formatMistBalance(json.result.totalBalance)
          : null;
      } catch {
        return null;
      }
    },
    []
  );

  const disconnectWallet = useCallback(async () => {
    try {
      if (activeSolanaProviderRef.current) {
        await activeSolanaProviderRef.current.disconnect();
      }
      if (activeSuiProviderRef.current) {
        await activeSuiProviderRef.current.features[
          "standard:disconnect"
        ]?.disconnect();
      }
    } catch {
      // Ignore provider-side disconnect errors so local state always clears cleanly
    }

    activeSuiProviderRef.current = null;
    activeSuiAccountRef.current = null;
    activeEvmProviderRef.current = null;
    activeSolanaProviderRef.current = null;
    setSession(null);
    setStatus("disconnected");
    setError(null);
    setConnectingWalletId(null);

    if (typeof window !== "undefined") {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const connectSuiWallet = useCallback(
    async (wallet: WalletOption, silent = false) => {
      const provider = wallet.suiProvider;
      const connectFeature = provider?.features["standard:connect"];
      if (!provider || !connectFeature) {
        throw new Error(`${wallet.name} is not installed in this browser.`);
      }

      const result = await connectFeature.connect(
        silent ? { silent: true } : undefined
      );
      const account = result?.accounts?.[0] ?? provider.accounts?.[0];

      if (!account?.address) {
        if (silent) {
          return;
        }
        throw new Error("No Sui accounts were returned by your wallet.");
      }

      const suiChain =
        account.chains?.find((c) => c.startsWith("sui:")) ??
        provider.chains.find((c) => c.startsWith("sui:")) ??
        "sui:testnet";
      const network = getSuiNetworkInfo(suiChain);
      const balanceFormatted = await fetchSuiBalance(
        account.address,
        network.chainId
      );

      activeEvmProviderRef.current = null;
      activeSolanaProviderRef.current = null;
      activeSuiProviderRef.current = provider;
      activeSuiAccountRef.current = account;

      setSession({
        walletId: wallet.id,
        walletName: wallet.name,
        walletIconUrl: wallet.iconUrl,
        ecosystem: "sui",
        address: account.address,
        chainId: network.chainId,
        chainName: network.name,
        nativeSymbol: "SUI",
        balanceFormatted,
      });
      setStatus("connected");
      setError(null);
      setIsModalOpen(false);

      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, wallet.id);
      }
    },
    [fetchSuiBalance]
  );

  const connectEvmWallet = useCallback(
    async (wallet: WalletOption, silent = false) => {
      const provider = wallet.evmProvider;
      if (!provider) {
        throw new Error(`${wallet.name} is not installed in this browser.`);
      }

      const method = silent ? "eth_accounts" : "eth_requestAccounts";
      const accounts = (await provider.request({ method })) as string[];

      if (!Array.isArray(accounts) || accounts.length === 0) {
        if (silent) {
          return;
        }
        throw new Error("No accounts were returned by your wallet.");
      }

      const rawChainId = (await provider.request({
        method: "eth_chainId",
      })) as string;
      const chainId = normalizeChainId(rawChainId || "0x1");
      const chainInfo = getEvmChainInfo(chainId);
      const address = accounts[0];
      const balanceFormatted = await fetchEvmBalance(provider, address);

      activeSuiProviderRef.current = null;
      activeSuiAccountRef.current = null;
      activeSolanaProviderRef.current = null;
      activeEvmProviderRef.current = provider;

      setSession({
        walletId: wallet.id,
        walletName: wallet.name,
        walletIconUrl: wallet.iconUrl,
        ecosystem: "evm",
        address,
        chainId,
        chainName: chainInfo.name,
        nativeSymbol: chainInfo.nativeSymbol,
        balanceFormatted,
      });
      setStatus("connected");
      setError(null);
      setIsModalOpen(false);

      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, wallet.id);
      }
    },
    [fetchEvmBalance]
  );

  const connectSolanaWallet = useCallback(
    async (wallet: WalletOption, silent = false) => {
      const provider = wallet.solanaProvider;
      if (!provider) {
        throw new Error(`${wallet.name} is not installed in this browser.`);
      }

      const response = await provider.connect(
        silent ? { onlyIfTrusted: true } : undefined
      );
      const pk = response?.publicKey ?? provider.publicKey;
      const address = pk?.toBase58 ? pk.toBase58() : pk?.toString?.();

      if (!address) {
        if (silent) {
          return;
        }
        throw new Error("No public key was returned by your Solana wallet.");
      }

      activeSuiProviderRef.current = null;
      activeSuiAccountRef.current = null;
      activeEvmProviderRef.current = null;
      activeSolanaProviderRef.current = provider;

      setSession({
        walletId: wallet.id,
        walletName: wallet.name,
        walletIconUrl: wallet.iconUrl,
        ecosystem: "solana",
        address,
        chainId: "solana-mainnet",
        chainName: "Solana Mainnet",
        nativeSymbol: "SOL",
        balanceFormatted: null,
      });
      setStatus("connected");
      setError(null);
      setIsModalOpen(false);

      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORAGE_KEY, wallet.id);
      }
    },
    []
  );

  const connectWallet = useCallback(
    async (walletId: string) => {
      const wallet = wallets.find((item) => item.id === walletId);
      if (!wallet) {
        setError("Selected wallet could not be found.");
        return;
      }

      if (!wallet.installed) {
        window.open(wallet.installUrl, "_blank", "noopener,noreferrer");
        return;
      }

      setError(null);
      setStatus("connecting");
      setConnectingWalletId(wallet.id);

      try {
        if (wallet.ecosystem === "sui") {
          await connectSuiWallet(wallet, false);
        } else if (wallet.ecosystem === "evm") {
          await connectEvmWallet(wallet, false);
        } else {
          await connectSolanaWallet(wallet, false);
        }
      } catch (err) {
        setStatus(session ? "connected" : "error");
        setError(getFriendlyWalletError(err));
      } finally {
        setConnectingWalletId(null);
      }
    },
    [
      connectEvmWallet,
      connectSolanaWallet,
      connectSuiWallet,
      session,
      wallets,
    ]
  );

  const switchEvmChain = useCallback(
    async (chainIdHex: string) => {
      const provider = activeEvmProviderRef.current;
      if (!provider || session?.ecosystem !== "evm") {
        return;
      }

      try {
        setError(null);
        await provider.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: chainIdHex }],
        });

        const chainInfo = getEvmChainInfo(chainIdHex);
        const balanceFormatted = await fetchEvmBalance(
          provider,
          session.address
        );

        setSession((prev) =>
          prev
            ? {
                ...prev,
                chainId: chainInfo.chainIdHex,
                chainName: chainInfo.name,
                nativeSymbol: chainInfo.nativeSymbol,
                balanceFormatted,
              }
            : null
        );
      } catch (err) {
        setError(getFriendlyWalletError(err));
      }
    },
    [fetchEvmBalance, session]
  );

  // Silent reconnect on page load if the user previously connected
  useEffect(() => {
    if (
      !isHydrated ||
      hasAttemptedAutoReconnectRef.current ||
      wallets.length === 0
    ) {
      return;
    }

    const lastWalletId = window.localStorage.getItem(STORAGE_KEY);
    if (!lastWalletId) {
      hasAttemptedAutoReconnectRef.current = true;
      return;
    }

    const target = wallets.find(
      (item) => item.id === lastWalletId && item.installed
    );
    if (!target) {
      return;
    }

    hasAttemptedAutoReconnectRef.current = true;

    const attemptSilentReconnect = async () => {
      try {
        if (target.ecosystem === "sui") {
          await connectSuiWallet(target, true);
        } else if (target.ecosystem === "evm") {
          await connectEvmWallet(target, true);
        } else {
          await connectSolanaWallet(target, true);
        }
      } catch {
        // Silent reconnect should never interrupt the user with an error banner
      }
    };

    void attemptSilentReconnect();
  }, [
    connectEvmWallet,
    connectSolanaWallet,
    connectSuiWallet,
    isHydrated,
    wallets,
  ]);

  // Subscribe to live EVM account & chain changes
  useEffect(() => {
    const provider = activeEvmProviderRef.current;
    if (!provider || session?.ecosystem !== "evm" || !provider.on) {
      return;
    }

    const handleAccountsChanged = (accountsArg: unknown) => {
      const accounts = Array.isArray(accountsArg)
        ? (accountsArg as string[])
        : [];
      if (accounts.length === 0) {
        void disconnectWallet();
        return;
      }

      const nextAddress = accounts[0];
      void fetchEvmBalance(provider, nextAddress).then((balanceFormatted) => {
        setSession((prev) =>
          prev ? { ...prev, address: nextAddress, balanceFormatted } : null
        );
      });
    };

    const handleChainChanged = (chainArg: unknown) => {
      const normalized = normalizeChainId(String(chainArg || "0x1"));
      const chainInfo = getEvmChainInfo(normalized);

      void fetchEvmBalance(provider, session.address).then(
        (balanceFormatted) => {
          setSession((prev) =>
            prev
              ? {
                  ...prev,
                  chainId: chainInfo.chainIdHex,
                  chainName: chainInfo.name,
                  nativeSymbol: chainInfo.nativeSymbol,
                  balanceFormatted,
                }
              : null
          );
        }
      );
    };

    const handleDisconnect = () => {
      void disconnectWallet();
    };

    provider.on("accountsChanged", handleAccountsChanged);
    provider.on("chainChanged", handleChainChanged);
    provider.on("disconnect", handleDisconnect);

    return () => {
      provider.removeListener?.("accountsChanged", handleAccountsChanged);
      provider.removeListener?.("chainChanged", handleChainChanged);
      provider.removeListener?.("disconnect", handleDisconnect);
    };
  }, [disconnectWallet, fetchEvmBalance, session?.address, session?.ecosystem]);

  // Subscribe to live Solana account & disconnect events
  useEffect(() => {
    const provider = activeSolanaProviderRef.current;
    if (!provider || session?.ecosystem !== "solana" || !provider.on) {
      return;
    }

    const handleAccountChanged = (publicKeyArg: unknown) => {
      const pk = publicKeyArg as {
        toBase58?: () => string;
        toString?: () => string;
      } | null;

      if (!pk) {
        void disconnectWallet();
        return;
      }

      const nextAddress = pk.toBase58 ? pk.toBase58() : pk.toString?.();
      if (!nextAddress) {
        void disconnectWallet();
        return;
      }

      setSession((prev) => (prev ? { ...prev, address: nextAddress } : null));
    };

    const handleDisconnect = () => {
      void disconnectWallet();
    };

    provider.on("accountChanged", handleAccountChanged);
    provider.on("disconnect", handleDisconnect);

    return () => {
      provider.off?.("accountChanged", handleAccountChanged);
      provider.off?.("disconnect", handleDisconnect);
      provider.removeListener?.("accountChanged", handleAccountChanged);
      provider.removeListener?.("disconnect", handleDisconnect);
    };
  }, [disconnectWallet, session?.ecosystem]);

  // Subscribe to live Sui Wallet Standard account & chain changes
  useEffect(() => {
    const provider = activeSuiProviderRef.current;
    const eventsFeature = provider?.features["standard:events"];
    if (!provider || session?.ecosystem !== "sui" || !eventsFeature) {
      return;
    }

    const unsubscribe = eventsFeature.on("change", ({ accounts }) => {
      if (!accounts || accounts.length === 0) {
        void disconnectWallet();
        return;
      }

      const nextAccount = accounts[0];
      activeSuiAccountRef.current = nextAccount;
      const nextChain =
        nextAccount.chains?.find((c) => c.startsWith("sui:")) ??
        session.chainId;
      const network = getSuiNetworkInfo(nextChain);

      void fetchSuiBalance(nextAccount.address, network.chainId).then(
        (balanceFormatted) => {
          setSession((prev) =>
            prev
              ? {
                  ...prev,
                  address: nextAccount.address,
                  chainId: network.chainId,
                  chainName: network.name,
                  balanceFormatted,
                }
              : null
          );
        }
      );
    });

    return () => {
      unsubscribe?.();
    };
  }, [disconnectWallet, fetchSuiBalance, session?.chainId, session?.ecosystem]);

  const signAndExecuteSuiTransaction = useCallback(
    async (transaction: Transaction): Promise<SuiTransactionExecutionResult> => {
      const provider = activeSuiProviderRef.current;
      const account = activeSuiAccountRef.current ?? provider?.accounts?.[0];

      if (!provider || !account || session?.ecosystem !== "sui") {
        throw new Error(
          "Connect a Sui wallet (e.g. Slush, Suiet, or Phantom Sui) to sign this transaction."
        );
      }

      const chain = (
        session.chainId.startsWith("sui:") ? session.chainId : "sui:testnet"
      ) as `${string}:${string}`;

      transaction.setSenderIfNotSet(account.address);

      try {
        const v2Feature = provider.features["sui:signAndExecuteTransaction"];
        const legacyFeature =
          provider.features["sui:signAndExecuteTransactionBlock"];

        let result: { digest: string } | undefined;

        if (v2Feature) {
          result = await v2Feature.signAndExecuteTransaction({
            transaction,
            account,
            chain,
          });
        } else if (legacyFeature) {
          result = await legacyFeature.signAndExecuteTransactionBlock({
            transactionBlock: transaction,
            account,
            chain,
          });
        } else {
          throw new Error(
            `${session.walletName} does not support Sui transaction execution.`
          );
        }

        if (!result?.digest) {
          throw new Error("Wallet did not return a transaction digest.");
        }

        const network = getSuiNetworkInfo(chain);

        // Refresh connected Sui balance after execution
        void fetchSuiBalance(account.address, network.chainId).then(
          (balanceFormatted) => {
            setSession((prev) =>
              prev && prev.address === account.address
                ? { ...prev, balanceFormatted }
                : prev
            );
          }
        );

        return {
          digest: result.digest,
          explorerTxUrl: `${network.explorerBaseUrl}/tx/${result.digest}`,
        };
      } catch (err) {
        throw new Error(getFriendlyWalletError(err));
      }
    },
    [fetchSuiBalance, session]
  );

  const openWalletModal = useCallback(() => {
    setError(null);
    setIsModalOpen(true);
  }, []);

  const closeWalletModal = useCallback(() => {
    setIsModalOpen(false);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = useMemo<Web3ContextValue>(
    () => ({
      status,
      session,
      error,
      wallets,
      isModalOpen,
      connectingWalletId,
      openWalletModal,
      closeWalletModal,
      connectWallet,
      disconnectWallet,
      switchEvmChain,
      signAndExecuteSuiTransaction,
      clearError,
    }),
    [
      clearError,
      closeWalletModal,
      connectWallet,
      connectingWalletId,
      disconnectWallet,
      error,
      isModalOpen,
      openWalletModal,
      session,
      signAndExecuteSuiTransaction,
      status,
      switchEvmChain,
      wallets,
    ]
  );

  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>;
}

/**
 * Accesses the active Web3 wallet connection state and actions.
 */
export function useWeb3(): Web3ContextValue {
  const ctx = useContext(Web3Context);
  if (!ctx) {
    throw new Error("useWeb3 must be used within a Web3Provider.");
  }
  return ctx;
}
