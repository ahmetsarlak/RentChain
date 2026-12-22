import {
  Wallet,
  ShieldCheck,
  FileText,
  RefreshCw,
} from "lucide-react";

import { useWallet } from "../context/WalletContext";
import { useContract } from "../context/ContractContext";
import { isSupportedNetwork } from "../utils/networks";

export default function Overview() {
  const { account, chainId, connectWallet } = useWallet();

  const {
    contractData,
    loading,
    error,
    refreshContract,
  } = useContract();

  const metrics = [
    {
      label: "Monthly rent",
      icon: Wallet,
      value: contractData
        ? `${contractData.monthlyRent} ETH`
        : "—",
      description: "Monthly rental payment",
    },
    {
      label: "Security deposit",
      icon: ShieldCheck,
      value: contractData
        ? `${contractData.deposit} ETH`
        : "—",
      description: contractData
        ? contractData.depositLocked
          ? "Deposit secured on-chain"
          : "Deposit not yet locked"
        : "Funds secured by smart contract",
    },
    {
      label: "Active contracts",
      icon: FileText,
      value: contractData
        ? contractData.contractActive
          ? "01"
          : "00"
        : "—",
      description: "Configured rental agreement",
    },
  ];

  return (
    <section>
      <div className="page-heading">
        <p className="page-eyebrow">Your workspace</p>
        <h1 className="heading-xl">Overview</h1>
        <p className="page-description">
          Manage your rental agreements, deposits
          and payments in one place.
        </p>
      </div>

      <div className="metrics-grid">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <article
              className="metric-card"
              key={metric.label}
            >
              <div className="metric-icon">
                <Icon size={20} strokeWidth={1.7} />
              </div>

              <p className="metric-label">
                {metric.label}
              </p>

              <h2 className="metric-value">
                {loading ? "..." : metric.value}
              </h2>

              <p className="metric-description">
                {metric.description}
              </p>
            </article>
          );
        })}
      </div>

      {!account ? (
        <div className="workspace-empty">
          <div className="empty-icon">
            <Wallet size={28} strokeWidth={1.5} />
          </div>

          <h2>Your rental workspace awaits.</h2>

          <p>
            Connect your wallet to access rental
            agreements and manage your on-chain assets.
          </p>

          <button
            className="primary-button"
            onClick={connectWallet}
          >
            Connect wallet
          </button>
        </div>
      ) : !isSupportedNetwork(chainId) ? (
        <div className="workspace-empty">
          <h2>Unsupported network</h2>
          <p>Switch to the configured RentChain network.</p>
        </div>
      ) : loading ? (
        <div className="workspace-empty">
          <h2>Synchronising blockchain data...</h2>
          <p>Retrieving your rental agreement.</p>
        </div>
      ) : error ? (
        <div className="workspace-empty">
          <h2>Unable to load contract</h2>
          <p role="alert">{error}</p>

          <button
            className="primary-button"
            onClick={refreshContract}
          >
            Try again
          </button>
        </div>
      ) : contractData ? (
        <article className="contract-summary">
          <div className="contract-summary-header">
            <div>
              <p className="page-eyebrow">
                Rental agreement
              </p>
              <h2 className="heading-lg">
                Contract overview
              </h2>
            </div>

            <button
              className="header-icon-button"
              onClick={refreshContract}
              aria-label="Refresh contract data"
              title="Refresh contract data"
            >
              <RefreshCw size={18} />
            </button>
          </div>

          <div className="contract-detail">
            <span>Contract status</span>

            <span
              className={
                contractData.contractActive
                  ? "status-active"
                  : "status-inactive"
              }
            >
              {contractData.contractActive
                ? "Active"
                : "Ended"}
            </span>
          </div>

          <div className="contract-detail">
            <span>Your role</span>
            <strong>{contractData.role}</strong>
          </div>

          <div className="contract-detail">
            <span>Duration</span>
            <strong>
              {contractData.durationMonths} months
            </strong>
          </div>

          <div className="contract-detail">
            <span>Deposit status</span>
            <strong>
              {contractData.depositLocked
                ? "Locked"
                : "Not locked"}
            </strong>
          </div>

          <div className="contract-detail">
            <span>Dispute status</span>
            <strong>
              {contractData.disputeRaised
                ? "Dispute raised"
                : "No disputes"}
            </strong>
          </div>

          <div className="contract-detail">
            <span>Contract address</span>
            <strong className="contract-address">
              {contractData.address}
            </strong>
          </div>
        </article>
      ) : null}
    </section>
  );
}