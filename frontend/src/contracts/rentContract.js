import { Contract, isAddress } from "ethers";

export const CONTRACT_ADDRESS =
  import.meta.env.VITE_RENT_CONTRACT_ADDRESS;

export const SUPPORTED_CHAIN_ID = Number(
  import.meta.env.VITE_CHAIN_ID || 31337
);

export const RENT_CONTRACT_ABI = [
  "function landlord() view returns (address)",
  "function tenant() view returns (address)",
  "function arbitrator() view returns (address)",

  "function monthlyRent() view returns (uint256)",
  "function deposit() view returns (uint256)",

  "function startTime() view returns (uint256)",
  "function durationMonths() view returns (uint256)",

  "function depositLocked() view returns (bool)",
  "function contractActive() view returns (bool)",
  "function disputeRaised() view returns (bool)",

  "function lockDeposit() payable",
  "function payRent() payable",
  "function raiseDispute()",
  "function resolveDispute(uint256 landlordAmount)",
  "function endContract()"
];

export async function getRentContract(provider) {
  if (!provider) {
    throw new Error("Wallet provider is unavailable.");
  }

  if (!CONTRACT_ADDRESS || !isAddress(CONTRACT_ADDRESS)) {
    throw new Error("Invalid contract address.");
  }

  const network = await provider.getNetwork();

  if (Number(network.chainId) !== SUPPORTED_CHAIN_ID) {
    throw new Error("Unsupported blockchain network.");
  }

  const code = await provider.getCode(CONTRACT_ADDRESS);

  if (code === "0x") {
    throw new Error("Smart contract not found on this network.");
  }

  return new Contract(
    CONTRACT_ADDRESS,
    RENT_CONTRACT_ABI,
    provider
  );
}