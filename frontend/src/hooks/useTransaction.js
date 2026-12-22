import { useRef, useState } from "react";
import { useWallet } from "../context/WalletContext";
import { useContract } from "../context/ContractContext";

export default function useTransaction() {
  const { provider, account } = useWallet();
  const { refreshContract } = useContract();

  const running = useRef(false);

  const [status, setStatus] = useState("idle");
  const [hash, setHash] = useState(null);
  const [error, setError] = useState(null);

  const isPending =
    status === "confirming" ||
    status === "processing";

  async function execute(action, ...args) {
    if (running.current) return null;

    setError(null);
    setHash(null);

    if (!provider || !account) {
      setStatus("error");
      setError("Connect your wallet first.");
      return null;
    }

    running.current = true;
    setStatus("confirming");

    try {
      const transaction = await action(
        provider,
        account,
        ...args
      );

      setHash(transaction.hash);
      setStatus("processing");

      const receipt = await transaction.wait();

      if (!receipt || receipt.status !== 1) {
        throw new Error("Transaction failed.");
      }

      setStatus("success");
      refreshContract();

      return receipt;
    } catch (err) {
      const rejected =
        err.code === "ACTION_REJECTED" ||
        err.code === 4001;

      setStatus(rejected ? "cancelled" : "error");

      setError(
        rejected
          ? "Transaction cancelled."
          : err.reason ||
            err.shortMessage ||
            err.message ||
            "Transaction failed."
      );

      return null;
    } finally {
      running.current = false;
    }
  }

  function reset() {
    if (running.current) return;

    setStatus("idle");
    setHash(null);
    setError(null);
  }

  return {
    execute,
    reset,
    status,
    hash,
    error,
    isPending,
  };
}