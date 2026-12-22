import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { formatEther } from "ethers";
import { useWallet } from "./WalletContext";

import {
  getRentContract,
  SUPPORTED_CHAIN_ID,
  CONTRACT_ADDRESS,
} from "../contracts/rentContract";

const ContractContext = createContext(null);

export function ContractProvider({ children }) {
  const { account, chainId, provider } = useWallet();

  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);

  const supported = chainId === SUPPORTED_CHAIN_ID;

  const refreshContract = useCallback(() => {
    setRevision((current) => current + 1);
  }, []);

  useEffect(() => {
    if (!account || !provider || !supported) {
      setResult(null);
      return;
    }

    let cancelled = false;

    async function loadContract() {
      try {
        const contract = await getRentContract(provider);

        const [
          landlord,
          tenant,
          arbitrator,
          monthlyRent,
          deposit,
          startTime,
          durationMonths,
          depositLocked,
          contractActive,
          disputeRaised,
        ] = await Promise.all([
          contract.landlord(),
          contract.tenant(),
          contract.arbitrator(),
          contract.monthlyRent(),
          contract.deposit(),
          contract.startTime(),
          contract.durationMonths(),
          contract.depositLocked(),
          contract.contractActive(),
          contract.disputeRaised(),
        ]);

        const address = account.toLowerCase();

        let role = "Observer";

        if (address === landlord.toLowerCase()) {
          role = "Landlord";
        } else if (address === tenant.toLowerCase()) {
          role = "Tenant";
        } else if (address === arbitrator.toLowerCase()) {
          role = "Arbitrator";
        }

        if (!cancelled) {
          setResult({
            account,
            chainId,
            provider,
            revision,
            error: null,
            data: {
              address: CONTRACT_ADDRESS,
              landlord,
              tenant,
              arbitrator,
              monthlyRent: formatEther(monthlyRent),
              deposit: formatEther(deposit),
              startTime: Number(startTime),
              durationMonths: durationMonths.toString(),
              depositLocked,
              contractActive,
              disputeRaised,
              role,
            },
          });
        }
      } catch (error) {
        if (!cancelled) {
          setResult({
            account,
            chainId,
            provider,
            revision,
            data: null,
            error: error.message || "Unable to load contract.",
          });
        }
      }
    }

    loadContract();

    return () => {
      cancelled = true;
    };
  }, [account, chainId, provider, supported, revision]);

  const current =
    result &&
    result.account === account &&
    result.chainId === chainId &&
    result.provider === provider &&
    result.revision === revision
      ? result
      : null;

  const loading = Boolean(
    account && provider && supported && !current
  );

  return (
    <ContractContext.Provider
      value={{
        contractData: current?.data || null,
        loading,
        error: current?.error || null,
        refreshContract,
      }}
    >
      {children}
    </ContractContext.Provider>
  );
}

export function useContract() {
  const context = useContext(ContractContext);

  if (!context) {
    throw new Error(
      "useContract must be used inside ContractProvider"
    );
  }

  return context;
}