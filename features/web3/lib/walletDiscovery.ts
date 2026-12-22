import type {
  Eip1193Provider,
  Eip6963ProviderDetail,
  SolanaInjectedProvider,
  SuiWalletStandardProvider,
  WalletEcosystem,
  WalletOption,
} from "../types/web3.types";

interface WindowWithWallets extends Window {
  ethereum?: Eip1193Provider;
  phantom?: {
    solana?: SolanaInjectedProvider;
    ethereum?: Eip1193Provider;
  };
  solana?: SolanaInjectedProvider;
  solflare?: SolanaInjectedProvider;
  backpack?: SolanaInjectedProvider & {
    solana?: SolanaInjectedProvider;
  };
  coinbaseSolana?: SolanaInjectedProvider;
}

interface WalletCatalogEntry {
  id: string;
  name: string;
  ecosystem: WalletEcosystem;
  rdnsMatches?: string[];
  nameMatches?: string[];
  accentColor: string;
  shortTag: string;
  installUrl: string;
  description: string;
}

/**
 * Curated popular wallets shown in the modal even before installation,
 * and enriched with live providers when detected in the user's browser.
 */
const POPULAR_WALLET_CATALOG: WalletCatalogEntry[] = [
  {
    id: "slush-sui",
    name: "Slush (Sui Wallet)",
    ecosystem: "sui",
    nameMatches: ["slush", "sui wallet", "mysten"],
    accentColor: "#4DA2FF",
    shortTag: "SU",
    installUrl: "https://slush.app/",
    description: "Official Sui Move wallet for OpenTreasury contracts",
  },
  {
    id: "suiet",
    name: "Suiet Wallet",
    ecosystem: "sui",
    nameMatches: ["suiet"],
    accentColor: "#38BDF8",
    shortTag: "ST",
    installUrl: "https://suiet.app/",
    description: "Open-source Sui Move wallet for browser & mobile",
  },
  {
    id: "phantom-sui",
    name: "Phantom (Sui)",
    ecosystem: "sui",
    nameMatches: ["phantom"],
    accentColor: "#AB9FF2",
    shortTag: "PH",
    installUrl: "https://phantom.app/download",
    description: "Connect Phantom directly to Sui Move networks",
  },
  {
    id: "metamask",
    name: "MetaMask",
    ecosystem: "evm",
    rdnsMatches: ["io.metamask", "io.metamask.flask", "io.metamask.mmi"],
    nameMatches: ["metamask"],
    accentColor: "#F6851B",
    shortTag: "MM",
    installUrl: "https://metamask.io/download/",
    description: "Popular EVM wallet for Ethereum & L2 networks",
  },
  {
    id: "phantom-solana",
    name: "Phantom",
    ecosystem: "solana",
    nameMatches: ["phantom"],
    accentColor: "#AB9FF2",
    shortTag: "PH",
    installUrl: "https://phantom.app/download",
    description: "Multi-chain wallet for Solana & Web3 apps",
  },
  {
    id: "phantom-evm",
    name: "Phantom (EVM)",
    ecosystem: "evm",
    rdnsMatches: ["app.phantom"],
    nameMatches: ["phantom"],
    accentColor: "#AB9FF2",
    shortTag: "PH",
    installUrl: "https://phantom.app/download",
    description: "Connect Phantom on Ethereum, Base & Polygon",
  },
  {
    id: "coinbase-wallet",
    name: "Coinbase Wallet",
    ecosystem: "evm",
    rdnsMatches: ["com.coinbase.wallet"],
    nameMatches: ["coinbase"],
    accentColor: "#0052FF",
    shortTag: "CB",
    installUrl: "https://www.coinbase.com/wallet/downloads",
    description: "Self-custody wallet with smart wallet support",
  },
  {
    id: "rabby",
    name: "Rabby Wallet",
    ecosystem: "evm",
    rdnsMatches: ["io.rabby"],
    nameMatches: ["rabby"],
    accentColor: "#7084FF",
    shortTag: "RB",
    installUrl: "https://rabby.io/",
    description: "Security-first EVM wallet with transaction preview",
  },
  {
    id: "solflare",
    name: "Solflare",
    ecosystem: "solana",
    nameMatches: ["solflare"],
    accentColor: "#FC7227",
    shortTag: "SF",
    installUrl: "https://solflare.com/download",
    description: "Dedicated Solana wallet for browser & mobile",
  },
  {
    id: "brave-wallet",
    name: "Brave Wallet",
    ecosystem: "evm",
    rdnsMatches: ["com.brave.wallet"],
    nameMatches: ["brave"],
    accentColor: "#FB542B",
    shortTag: "BR",
    installUrl: "https://brave.com/wallet/",
    description: "Built-in browser wallet for EVM networks",
  },
  {
    id: "trust-wallet",
    name: "Trust Wallet",
    ecosystem: "evm",
    rdnsMatches: ["com.trustwallet.app"],
    nameMatches: ["trust"],
    accentColor: "#0500FF",
    shortTag: "TW",
    installUrl: "https://trustwallet.com/download",
    description: "Multi-chain self-custody wallet extension",
  },
];

function matchCatalogEntry(
  detail: Eip6963ProviderDetail
): WalletCatalogEntry | undefined {
  const rdns = detail.info.rdns.toLowerCase();
  const name = detail.info.name.toLowerCase();

  return POPULAR_WALLET_CATALOG.find(
    (entry) =>
      entry.ecosystem === "evm" &&
      (entry.rdnsMatches?.some((match) => rdns.includes(match)) ||
        entry.nameMatches?.some((match) => name.includes(match)))
  );
}

function getFallbackShortTag(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "W3";
}

function matchSuiCatalogEntry(
  provider: SuiWalletStandardProvider
): WalletCatalogEntry | undefined {
  const name = provider.name.toLowerCase();
  return POPULAR_WALLET_CATALOG.find(
    (entry) =>
      entry.ecosystem === "sui" &&
      entry.nameMatches?.some((match) => name.includes(match))
  );
}

/**
 * Discovers all available browser wallets (Sui Wallet Standard, EIP-6963 EVM providers,
 * legacy `window.ethereum`, and injected Solana wallets) merged with the popular catalog.
 */
export function buildWalletOptions(
  eip6963Providers: Eip6963ProviderDetail[],
  suiStandardWallets: SuiWalletStandardProvider[] = []
): WalletOption[] {
  const walletMap = new Map<string, WalletOption>();

  // 1. Seed popular wallet catalog as uninstalled by default
  for (const entry of POPULAR_WALLET_CATALOG) {
    walletMap.set(entry.id, {
      id: entry.id,
      name: entry.name,
      ecosystem: entry.ecosystem,
      accentColor: entry.accentColor,
      shortTag: entry.shortTag,
      installed: false,
      installUrl: entry.installUrl,
      description: entry.description,
    });
  }

  // 1b. Merge discovered Sui Wallet Standard providers (Slush, Suiet, Phantom Sui, Nightly, etc.)
  for (const provider of suiStandardWallets) {
    const matched = matchSuiCatalogEntry(provider);

    if (matched) {
      const existing = walletMap.get(matched.id)!;
      walletMap.set(matched.id, {
        ...existing,
        name: matched.id === "phantom-sui" ? "Phantom (Sui)" : provider.name,
        iconUrl: provider.icon || existing.iconUrl,
        installed: true,
        suiProvider: provider,
      });
    } else {
      const slug = provider.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const customId = `sui-${slug}`;
      walletMap.set(customId, {
        id: customId,
        name: provider.name,
        ecosystem: "sui",
        iconUrl: provider.icon,
        accentColor: "#4DA2FF",
        shortTag: getFallbackShortTag(provider.name),
        installed: true,
        installUrl: "https://sui.io/ecosystem",
        description: "Detected Sui Wallet Standard provider",
        suiProvider: provider,
      });
    }
  }

  // 2. Merge EIP-6963 discovered EVM providers (highest fidelity, zero conflicts)
  for (const detail of eip6963Providers) {
    const matched = matchCatalogEntry(detail);

    if (matched) {
      const existing = walletMap.get(matched.id)!;
      walletMap.set(matched.id, {
        ...existing,
        name: matched.id === "phantom-evm" ? "Phantom (EVM)" : detail.info.name,
        rdns: detail.info.rdns,
        iconUrl: detail.info.icon || existing.iconUrl,
        installed: true,
        evmProvider: detail.provider,
      });
    } else {
      const customId = `evm-${detail.info.rdns || detail.info.uuid}`;
      walletMap.set(customId, {
        id: customId,
        name: detail.info.name,
        ecosystem: "evm",
        rdns: detail.info.rdns,
        iconUrl: detail.info.icon,
        accentColor: "#38BDF8",
        shortTag: getFallbackShortTag(detail.info.name),
        installed: true,
        installUrl: "https://ethereum.org/en/wallets/find-wallet/",
        description: "Detected EVM browser wallet",
        evmProvider: detail.provider,
      });
    }
  }

  if (typeof window !== "undefined") {
    const win = window as WindowWithWallets;

    // 3. Fallback to legacy window.ethereum if not already detected via EIP-6963
    const legacyProviders: Eip1193Provider[] = Array.isArray(
      win.ethereum?.providers
    )
      ? win.ethereum.providers
      : win.ethereum
        ? [win.ethereum]
        : [];

    for (const provider of legacyProviders) {
      if (provider.isMetaMask && !provider.isBraveWallet && !provider.isRabby) {
        const mm = walletMap.get("metamask");
        if (mm && !mm.installed) {
          walletMap.set("metamask", {
            ...mm,
            installed: true,
            evmProvider: provider,
          });
        }
      } else if (provider.isCoinbaseWallet) {
        const cb = walletMap.get("coinbase-wallet");
        if (cb && !cb.installed) {
          walletMap.set("coinbase-wallet", {
            ...cb,
            installed: true,
            evmProvider: provider,
          });
        }
      } else if (provider.isRabby) {
        const rb = walletMap.get("rabby");
        if (rb && !rb.installed) {
          walletMap.set("rabby", {
            ...rb,
            installed: true,
            evmProvider: provider,
          });
        }
      } else if (provider.isBraveWallet) {
        const br = walletMap.get("brave-wallet");
        if (br && !br.installed) {
          walletMap.set("brave-wallet", {
            ...br,
            installed: true,
            evmProvider: provider,
          });
        }
      } else if (provider.isPhantom) {
        const ph = walletMap.get("phantom-evm");
        if (ph && !ph.installed) {
          walletMap.set("phantom-evm", {
            ...ph,
            installed: true,
            evmProvider: provider,
          });
        }
      } else if (
        !Array.from(walletMap.values()).some(
          (w) => w.ecosystem === "evm" && w.installed
        )
      ) {
        walletMap.set("injected-evm", {
          id: "injected-evm",
          name: "Browser Wallet",
          ecosystem: "evm",
          accentColor: "#38BDF8",
          shortTag: "EV",
          installed: true,
          installUrl: "https://ethereum.org/en/wallets/find-wallet/",
          description: "Detected injected EVM wallet",
          evmProvider: provider,
        });
      }
    }

    // Also detect Phantom's dedicated EVM object if EIP-6963 wasn't announced yet
    if (win.phantom?.ethereum) {
      const phEvm = walletMap.get("phantom-evm");
      if (phEvm && !phEvm.installed) {
        walletMap.set("phantom-evm", {
          ...phEvm,
          installed: true,
          evmProvider: win.phantom.ethereum,
        });
      }
    }

    // 4. Detect Solana injected wallets (Phantom, Solflare, Backpack, Coinbase Solana)
    const phantomSolana =
      win.phantom?.solana?.isPhantom
        ? win.phantom.solana
        : win.solana?.isPhantom
          ? win.solana
          : undefined;

    if (phantomSolana) {
      const phSol = walletMap.get("phantom-solana")!;
      walletMap.set("phantom-solana", {
        ...phSol,
        installed: true,
        solanaProvider: phantomSolana,
      });
    }

    if (win.solflare?.isSolflare) {
      const sf = walletMap.get("solflare")!;
      walletMap.set("solflare", {
        ...sf,
        installed: true,
        solanaProvider: win.solflare,
      });
    }

    const backpackSolana = win.backpack?.solana ?? win.backpack;
    if (backpackSolana && typeof backpackSolana.connect === "function") {
      walletMap.set("backpack-solana", {
        id: "backpack-solana",
        name: "Backpack",
        ecosystem: "solana",
        accentColor: "#E33E3F",
        shortTag: "BP",
        installed: true,
        installUrl: "https://backpack.app/downloads",
        description: "Detected Solana & xNFT wallet",
        solanaProvider: backpackSolana,
      });
    }

    if (
      win.coinbaseSolana &&
      typeof win.coinbaseSolana.connect === "function"
    ) {
      walletMap.set("coinbase-solana", {
        id: "coinbase-solana",
        name: "Coinbase (Solana)",
        ecosystem: "solana",
        accentColor: "#0052FF",
        shortTag: "CB",
        installed: true,
        installUrl: "https://www.coinbase.com/wallet/downloads",
        description: "Detected Coinbase Solana provider",
        solanaProvider: win.coinbaseSolana,
      });
    }
  }

  // Sort: installed wallets first, preserving catalog prominence
  return Array.from(walletMap.values()).sort((a, b) => {
    if (a.installed !== b.installed) {
      return a.installed ? -1 : 1;
    }
    return 0;
  });
}
