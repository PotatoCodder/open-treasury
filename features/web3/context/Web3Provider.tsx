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

import { getEvmChainInfo, normalizeChainId } from "../lib/chains";
import { buildWalletOptions } from "../lib/walletDiscovery";
import { formatWeiBalance, getFriendlyWalletError } from "../lib/walletUtils";
import type {
  ConnectedWalletSession,
  Eip1193Provider,
  Eip6963ProviderDetail,
  SolanaInjectedProvider,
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

  const activeEvmProviderRef = useRef<Eip1193Provider | null>(null);
  const activeSolanaProviderRef = useRef<SolanaInjectedProvider | null>(null);
  const hasAttemptedAutoReconnectRef = useRef(false);

  // Discover EIP-6963 providers on mount
  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const handleAnnounce = (event: Event) => {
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

    window.addEventListener("eip6963:announceProvider", handleAnnounce);
    window.dispatchEvent(new Event("eip6963:requestProvider"));

    return () => {
      window.removeEventListener("eip6963:announceProvider", handleAnnounce);
    };
  }, []);

  const wallets = useMemo<WalletOption[]>(() => {
    if (!isHydrated) {
      return [];
    }
    return buildWalletOptions(eip6963Providers);
  }, [eip6963Providers, isHydrated]);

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

  const disconnectWallet = useCallback(async () => {
    try {
      if (activeSolanaProviderRef.current) {
        await activeSolanaProviderRef.current.disconnect();
      }
    } catch {
      // Ignore provider-side disconnect errors so local state always clears cleanly
    }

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
        if (wallet.ecosystem === "evm") {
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
    [connectEvmWallet, connectSolanaWallet, session, wallets]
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
        if (target.ecosystem === "evm") {
          await connectEvmWallet(target, true);
        } else {
          await connectSolanaWallet(target, true);
        }
      } catch {
        // Silent reconnect should never interrupt the user with an error banner
      }
    };

    void attemptSilentReconnect();
  }, [connectEvmWallet, connectSolanaWallet, isHydrated, wallets]);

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
