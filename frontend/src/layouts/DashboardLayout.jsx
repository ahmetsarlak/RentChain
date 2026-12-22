
import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

import Sidebar from "../components/Sidebar";
import { useWallet } from "../context/WalletContext";
import Header from "../components/Header";

export default function DashboardLayout() {
  const location = useLocation();
  const reducedMotion = useReducedMotion();

  const [collapsed, setCollapsed] = useState(false);

  const [theme, setTheme] = useState(() =>
    localStorage.getItem("rentchain-theme") === "light"
      ? "light"
      : "dark"
    );

    const {
        account,
        connecting,
        connectWallet,
        error,
    } = useWallet();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("rentchain-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) =>
      current === "dark" ? "light" : "dark"
    );
  }

  return (
    <div className="dashboard-layout">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((current) => !current)}
      />

      <div className="dashboard-main">
              <Header
                  theme={theme}
                  onToggleTheme={toggleTheme}
                  account={account}
                  connecting={connecting}
                  onConnectWallet={connectWallet}
              />

              {error && (
                  <div className="wallet-error" role="alert">
                      {error}
                  </div>
              )}

        <main className="dashboard-content">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{
                opacity: 0,
                y: reducedMotion ? 0 : 8,
              }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: reducedMotion ? 0 : 0.2,
              }}
              className="page-container"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
