
import { useLocation } from "react-router-dom";

import {
  ChevronRight,
  LayoutDashboard,
  Sun,
  Moon,
  Wallet,
} from "lucide-react";

const pageTitles = {
  "/": "Overview",
  "/contracts": "Contracts",
  "/payments": "Payments",
  "/deposits": "Deposits",
  "/disputes": "Disputes",
  "/activity": "Activity",
  "/settings": "Settings",
};

export default function Header({
  theme = "dark",
  onToggleTheme,
  account,
  onConnectWallet,
  connecting = false,
}) {
  const location = useLocation();

  const pageTitle =
    pageTitles[location.pathname] || "Workspace";

  const shortAddress = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : null;

  return (
    <header className="app-header">
      <div className="header-breadcrumb">
        <LayoutDashboard size={17} strokeWidth={1.7} />

        <span className="breadcrumb-parent">
          Workspace
        </span>

        <ChevronRight size={14} />

        <span className="breadcrumb-current">
          {pageTitle}
        </span>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className="header-icon-button"
          onClick={onToggleTheme}
          aria-label={
            theme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          title="Toggle theme"
        >
          {theme === "dark" ? (
            <Sun size={19} strokeWidth={1.7} />
          ) : (
            <Moon size={19} strokeWidth={1.7} />
          )}
        </button>

        <div className="header-separator" />

        <button
          type="button"
          className={`wallet-button ${account ? "connected" : ""}`}
          onClick={onConnectWallet}
          disabled={
            connecting || Boolean(account) || !onConnectWallet
          }
        >
          {account ? (
            <span className="wallet-status-dot" />
          ) : (
            <Wallet size={17} strokeWidth={1.8} />
          )}

          <span>
            {connecting
              ? "Connecting..."
              : shortAddress || "Connect wallet"}
          </span>
        </button>
      </div>
    </header>
  );
}
