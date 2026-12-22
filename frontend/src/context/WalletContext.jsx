
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { BrowserProvider } from "ethers";

const WalletContext = createContext(null);

export function WalletProvider({ children }) {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const ethereum = window.ethereum;

    if (!ethereum) return;

    let active = true;
    const browserProvider = new BrowserProvider(
      ethereum,
      "any"
    );

    setProvider(browserProvider);

    function handleAccountsChanged(accounts) {
      setAccount(accounts[0] || null);
      setError(null);
    }

    function handleChainChanged(networkId) {
      setChainId(Number(networkId));
      setError(null);
    }

    function handleDisconnect() {
      setAccount(null);
      setChainId(null);
    }

    ethereum.on("accountsChanged", handleAccountsChanged);
    ethereum.on("chainChanged", handleChainChanged);
    ethereum.on("disconnect", handleDisconnect);

    async function restoreConnection() {
      try {
        const accounts = await ethereum.request({
          method: "eth_accounts",
        });

        const networkId = await ethereum.request({
          method: "eth_chainId",
        });

        if (active) {
          setAccount(accounts[0] || null);
          setChainId(Number(networkId));
        }
      } catch {
        if (active) {
          setError("Unable to restore wallet connection.");
        }
      }
    }

    restoreConnection();

    return () => {
      active = false;

      ethereum.removeListener(
        "accountsChanged",
        handleAccountsChanged
      );

      ethereum.removeListener(
        "chainChanged",
        handleChainChanged
      );

      ethereum.removeListener(
        "disconnect",
        handleDisconnect
      );
    };
  }, []);

  async function connectWallet() {
    setError(null);

    if (!window.ethereum) {
      setError(
        "No Ethereum wallet detected. Please install MetaMask."
      );
      return;
    }

    setConnecting(true);

    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      const networkId = await window.ethereum.request({
        method: "eth_chainId",
      });

      const browserProvider = new BrowserProvider(
        window.ethereum,
        "any"
      );

      setProvider(browserProvider);
      setAccount(accounts[0] || null);
      setChainId(Number(networkId));
    } catch (err) {
      if (err.code === 4001) {
        setError("Wallet connection was cancelled.");
      } else {
        setError("Unable to connect wallet. Please try again.");
      }
    } finally {
      setConnecting(false);
    }
  }

  return (
    <WalletContext.Provider
      value={{
        account,
        chainId,
        provider,
        connecting,
        error,
        connectWallet,
        isConnected: Boolean(account),
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);

  if (!context) {
    throw new Error(
      "useWallet must be used inside WalletProvider"
    );
  }

  return context;
}
