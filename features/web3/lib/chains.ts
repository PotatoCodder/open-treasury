import type { EvmChainConfig } from "../types/web3.types";

/**
 * Well-known EVM chains supported for display, explorer links, and quick switching.
 */
export const EVM_CHAINS: Record<string, EvmChainConfig> = {
  "0x1": {
    chainIdHex: "0x1",
    chainIdDecimal: 1,
    name: "Ethereum Mainnet",
    shortName: "Ethereum",
    nativeSymbol: "ETH",
    explorerBaseUrl: "https://etherscan.io",
  },
  "0x89": {
    chainIdHex: "0x89",
    chainIdDecimal: 137,
    name: "Polygon PoS",
    shortName: "Polygon",
    nativeSymbol: "POL",
    explorerBaseUrl: "https://polygonscan.com",
  },
  "0x2105": {
    chainIdHex: "0x2105",
    chainIdDecimal: 8453,
    name: "Base",
    shortName: "Base",
    nativeSymbol: "ETH",
    explorerBaseUrl: "https://basescan.org",
  },
  "0xa4b1": {
    chainIdHex: "0xa4b1",
    chainIdDecimal: 42161,
    name: "Arbitrum One",
    shortName: "Arbitrum",
    nativeSymbol: "ETH",
    explorerBaseUrl: "https://arbiscan.io",
  },
  "0xa": {
    chainIdHex: "0xa",
    chainIdDecimal: 10,
    name: "OP Mainnet",
    shortName: "Optimism",
    nativeSymbol: "ETH",
    explorerBaseUrl: "https://optimistic.etherscan.io",
  },
  "0xaa36a7": {
    chainIdHex: "0xaa36a7",
    chainIdDecimal: 11155111,
    name: "Sepolia Testnet",
    shortName: "Sepolia",
    nativeSymbol: "ETH",
    explorerBaseUrl: "https://sepolia.etherscan.io",
    isTestnet: true,
  },
};

/**
 * Ordered list of chains shown in the wallet account network switcher.
 */
export const SWITCHABLE_EVM_CHAINS: EvmChainConfig[] = [
  EVM_CHAINS["0x1"],
  EVM_CHAINS["0x2105"],
  EVM_CHAINS["0x89"],
  EVM_CHAINS["0xa4b1"],
  EVM_CHAINS["0xaa36a7"],
];

/**
 * Normalizes a chain ID (hex or decimal string) to lowercase `0x...` format.
 */
export function normalizeChainId(chainId: string | number): string {
  if (typeof chainId === "number") {
    return `0x${chainId.toString(16)}`;
  }

  const trimmed = chainId.trim().toLowerCase();
  if (trimmed.startsWith("0x")) {
    return trimmed;
  }

  const parsed = Number.parseInt(trimmed, 10);
  return Number.isNaN(parsed) ? trimmed : `0x${parsed.toString(16)}`;
}

/**
 * Metadata for Sui networks used by OpenTreasury's Move smart contracts.
 */
export interface SuiNetworkConfig {
  chainId: "sui:mainnet" | "sui:testnet" | "sui:devnet";
  name: string;
  shortName: string;
  nativeSymbol: "SUI";
  rpcUrl: string;
  explorerBaseUrl: string;
  isTestnet?: boolean;
}

export const SUI_NETWORKS: Record<string, SuiNetworkConfig> = {
  "sui:mainnet": {
    chainId: "sui:mainnet",
    name: "Sui Mainnet",
    shortName: "Sui",
    nativeSymbol: "SUI",
    rpcUrl: "https://fullnode.mainnet.sui.io:443",
    explorerBaseUrl: "https://suiscan.xyz/mainnet",
  },
  "sui:testnet": {
    chainId: "sui:testnet",
    name: "Sui Testnet",
    shortName: "Sui Testnet",
    nativeSymbol: "SUI",
    rpcUrl: "https://fullnode.testnet.sui.io:443",
    explorerBaseUrl: "https://suiscan.xyz/testnet",
    isTestnet: true,
  },
  "sui:devnet": {
    chainId: "sui:devnet",
    name: "Sui Devnet",
    shortName: "Sui Devnet",
    nativeSymbol: "SUI",
    rpcUrl: "https://fullnode.devnet.sui.io:443",
    explorerBaseUrl: "https://suiscan.xyz/devnet",
    isTestnet: true,
  },
};

/**
 * Resolves display & explorer metadata for a Sui Wallet Standard chain identifier.
 */
export function getSuiNetworkInfo(chainId?: string): SuiNetworkConfig {
  if (chainId && SUI_NETWORKS[chainId]) {
    return SUI_NETWORKS[chainId];
  }
  return SUI_NETWORKS["sui:testnet"];
}

/**
 * Resolves display metadata for any EVM chain ID, gracefully falling back for custom networks.
 */
export function getEvmChainInfo(chainId: string | number): EvmChainConfig {
  const hex = normalizeChainId(chainId);
  const known = EVM_CHAINS[hex];

  if (known) {
    return known;
  }

  const decimal = Number.parseInt(hex, 16);
  return {
    chainIdHex: hex,
    chainIdDecimal: Number.isNaN(decimal) ? 0 : decimal,
    name: Number.isNaN(decimal) ? `Chain ${hex}` : `Chain #${decimal}`,
    shortName: Number.isNaN(decimal) ? hex : `#${decimal}`,
    nativeSymbol: "ETH",
    explorerBaseUrl: "https://etherscan.io",
  };
}
