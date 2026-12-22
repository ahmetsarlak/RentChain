import { SUPPORTED_CHAIN_ID } from "../contracts/rentContract";

const networks = {
    1: "Ethereum Mainnet",
    11155111: "Sepolia Testnet",
    31337: "Hardhat Local",
    1337: "Localhost",
    137: "Polygon",
    42161: "Arbitrum One",
    10: "Optimism",
    8453: "Base",
};

export function getNetworkName(chainId) {
    if (!chainId) return "Not connected";

    return networks[chainId] || `Chain ${chainId}`;
}

export function isSupportedNetwork(chainId) {
  return Number(chainId) === SUPPORTED_CHAIN_ID;
}