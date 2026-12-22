import { NavLink } from "react-router-dom";
import { motion } from "motion/react";

import {
  LayoutDashboard,
  FileText,
  CreditCard,
  ShieldCheck,
  Scale,
  Activity,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import Logo from "./Logo";
import { useWallet } from "../context/WalletContext";

import {
  getNetworkName,
  isSupportedNetwork,
} from "../utils/networks";

const navigation = [
  {
    label: "Workspace",
    items: [
      { name: "Overview", path: "/", icon: LayoutDashboard },
      { name: "Contracts", path: "/contracts", icon: FileText },
      { name: "Payments", path: "/payments", icon: CreditCard },
      { name: "Deposits", path: "/deposits", icon: ShieldCheck },
      { name: "Disputes", path: "/disputes", icon: Scale },
    ],
  },
  {
    label: "Management",
    items: [
      { name: "Activity", path: "/activity", icon: Activity },
      { name: "Settings", path: "/settings", icon: Settings },
    ],
  },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { account, chainId } = useWallet();

  const networkName = account
    ? getNetworkName(chainId)
    : "Not connected";

  const networkStatus = !account
    ? "disconnected"
    : isSupportedNetwork(chainId)
      ? "connected"
      : "unsupported";

  return (
    <motion.aside
      className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}
      initial={false}
      animate={{ width: collapsed ? 76 : 248 }}
      transition={{
        duration: 0.3,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="sidebar-brand">
        <Logo collapsed={collapsed} />
      </div>

      <nav className="sidebar-navigation" aria-label="Main navigation">
        {navigation.map((group) => (
          <div className="navigation-group" key={group.label}>
            {!collapsed && (
              <p className="navigation-label">
                {group.label}
              </p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  title={collapsed ? item.name : undefined}
                  aria-label={item.name}
                  className={({ isActive }) =>
                    `navigation-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.7} />

                  {!collapsed && (
                    <span>{item.name}</span>
                  )}
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-network" title={networkName}>
          <span
            className={`network-indicator ${networkStatus}`}
          />

          {!collapsed && (
            <div className="network-details">
              <span>{networkName}</span>

              <small>
                {!account
                  ? "Wallet disconnected"
                  : networkStatus === "connected"
                    ? "Network supported"
                    : "Unsupported network"}
              </small>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sidebar-toggle"
          onClick={onToggle}
          aria-label={
            collapsed ? "Expand sidebar" : "Collapse sidebar"
          }
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={19} />
          ) : (
            <PanelLeftClose size={19} />
          )}

          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </motion.aside>
  );
}