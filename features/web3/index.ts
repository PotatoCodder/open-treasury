export { Web3Provider, useWeb3 } from "./context/Web3Provider";
export { WalletConnectButton } from "./components/WalletConnectButton";
export { WalletConnectModal } from "./components/WalletConnectModal";
export {
  formatWalletAddress,
  formatWeiBalance,
  getAddressExplorerUrl,
} from "./lib/walletUtils";
export {
  EVM_CHAINS,
  SWITCHABLE_EVM_CHAINS,
  getEvmChainInfo,
} from "./lib/chains";
export type {
  ConnectedWalletSession,
  EvmChainConfig,
  WalletConnectionStatus,
  WalletEcosystem,
  WalletOption,
  Web3ContextValue,
} from "./types/web3.types";
