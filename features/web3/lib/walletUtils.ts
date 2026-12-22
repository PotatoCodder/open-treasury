import { getEvmChainInfo, getSuiNetworkInfo } from "./chains";
import type { WalletEcosystem } from "../types/web3.types";

/**
 * Shortens a blockchain address for compact display (e.g. `0x71C7...9A21`).
 */
export function formatWalletAddress(
  address: string,
  prefixLength = 6,
  suffixLength = 4
): string {
  if (!address || address.length <= prefixLength + suffixLength + 3) {
    return address;
  }

  return `${address.slice(0, prefixLength)}...${address.slice(-suffixLength)}`;
}

/**
 * Converts a hex wei string into a clean human-readable balance string.
 */
export function formatWeiBalance(hexWei: string): string {
  try {
    const wei = BigInt(hexWei);
    const whole = wei / BigInt(10 ** 18);
    const remainder = wei % BigInt(10 ** 18);
    const fractional = remainder
      .toString()
      .padStart(18, "0")
      .slice(0, 4)
      .replace(/0+$/, "");

    return fractional ? `${whole.toString()}.${fractional}` : whole.toString();
  } catch {
    return "0";
  }
}

/**
 * Converts a Sui MIST balance string (1 SUI = 10^9 MIST) into a clean human-readable string.
 */
export function formatMistBalance(mistValue: string | bigint): string {
  try {
    const mist = typeof mistValue === "bigint" ? mistValue : BigInt(mistValue);
    const divisor = BigInt(10 ** 9);
    const whole = mist / divisor;
    const remainder = mist % divisor;
    const fractional = remainder
      .toString()
      .padStart(9, "0")
      .slice(0, 4)
      .replace(/0+$/, "");

    return fractional ? `${whole.toString()}.${fractional}` : whole.toString();
  } catch {
    return "0";
  }
}

/**
 * Builds a public block explorer URL for the connected wallet address.
 */
export function getAddressExplorerUrl(
  ecosystem: WalletEcosystem,
  address: string,
  chainId: string
): string {
  if (ecosystem === "sui") {
    const network = getSuiNetworkInfo(chainId);
    return `${network.explorerBaseUrl}/account/${address}`;
  }

  if (ecosystem === "solana") {
    return `https://solscan.io/account/${address}`;
  }

  const chain = getEvmChainInfo(chainId);
  return `${chain.explorerBaseUrl}/address/${address}`;
}

/**
 * Maps raw wallet RPC / provider errors to friendly, actionable user messages.
 */
export function getFriendlyWalletError(error: unknown): string {
  if (!error) {
    return "Unable to connect to your wallet. Please try again.";
  }

  const errObj = error as {
    code?: number | string;
    message?: string;
    shortMessage?: string;
  };

  const code = errObj.code;
  const rawMessage = (errObj.shortMessage || errObj.message || "").toLowerCase();

  if (
    code === 4001 ||
    code === "ACTION_REJECTED" ||
    rawMessage.includes("user rejected") ||
    rawMessage.includes("user denied") ||
    rawMessage.includes("rejected the request") ||
    rawMessage.includes("cancelled")
  ) {
    return "Connection request was cancelled in your wallet.";
  }

  if (
    code === -32002 ||
    rawMessage.includes("already pending") ||
    rawMessage.includes("request of type")
  ) {
    return "A wallet prompt is already open. Check your browser extension to approve it.";
  }

  if (code === 4902) {
    return "This network is not yet added to your wallet. Add it in your wallet settings and try again.";
  }

  if (rawMessage.includes("locked")) {
    return "Your wallet appears to be locked. Unlock your extension and try again.";
  }

  if (errObj.message && errObj.message.length < 140) {
    return errObj.message;
  }

  return "Could not connect to your wallet. Make sure the extension is unlocked and try again.";
}
