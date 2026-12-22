import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.jsx";

import { WalletProvider } from "./context/WalletContext";
import { ContractProvider } from "./context/ContractContext";

import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";

import "./styles/globals.css";
import "./styles/brand.css";
import "./styles/sidebar.css";
import "./styles/header.css";
import "./styles/layout.css";
import "./styles/dashboard.css";

ReactDOM.createRoot(
  document.getElementById("root")
).render(
  <React.StrictMode>
    <WalletProvider>
      <ContractProvider>
        <App />
      </ContractProvider>
    </WalletProvider>
  </React.StrictMode>
);