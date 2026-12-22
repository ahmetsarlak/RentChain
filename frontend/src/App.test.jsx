import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import App from "./App.jsx";
import { WalletProvider } from "./context/WalletContext";
import { ContractProvider } from "./context/ContractContext";

function renderApp() {
  return render(
    <WalletProvider>
      <ContractProvider>
        <App />
      </ContractProvider>
    </WalletProvider>
  );
}

describe("RentChain Application", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState({}, "", "/");
  });

  afterEach(() => {
    cleanup();
  });

  it("renders the RentChain brand", () => {
    renderApp();

    expect(
      screen.getByText(/RentChain/i)
    ).toBeInTheDocument();
  });

  it("renders the overview dashboard", () => {
    renderApp();

    expect(
      screen.getByRole("heading", { name: "Overview" })
    ).toBeInTheDocument();
  });

  it("renders the wallet connection button", () => {
    renderApp();

    expect(
      screen.getAllByRole("button", { name: /connect wallet/i }).length
    ).toBeGreaterThan(0);
  });

  it("renders the monthly rent metric", () => {
    renderApp();

    expect(
      screen.getByText("Monthly rent")
    ).toBeInTheDocument();
  });

  it("renders the security deposit metric", () => {
    renderApp();

    expect(
      screen.getByText("Security deposit")
    ).toBeInTheDocument();
  });

  it("renders the active contracts metric", () => {
    renderApp();

    expect(
      screen.getByText("Active contracts")
    ).toBeInTheDocument();
  });

  it.each([
    "Overview",
    "Contracts",
    "Payments",
    "Deposits",
    "Disputes",
    "Activity",
    "Settings"
  ])("renders the %s navigation link", (name) => {
    renderApp();

    expect(
      screen.getByRole("link", { name })
    ).toBeInTheDocument();
  });

  it("navigates to the contracts page", async () => {
    renderApp();

    fireEvent.click(
      screen.getByRole("link", { name: "Contracts" })
    );

    expect(
      await screen.findByRole("heading", { name: "Contracts", level: 1 })
    ).toBeInTheDocument();
  });

  it("navigates to the payments page", async () => {
    renderApp();

    fireEvent.click(
      screen.getByRole("link", { name: "Payments" })
    );

    expect(
      await screen.findByRole("heading", { name: "Payments", level: 1 })
    ).toBeInTheDocument();
  });

  it("initializes the dark theme", () => {
    renderApp();

    expect(
      document.documentElement.dataset.theme
    ).toBe("dark");
  });

  it("restores the saved light theme", () => {
    localStorage.setItem("rentchain-theme", "light");

    renderApp();

    expect(
      document.documentElement.dataset.theme
    ).toBe("light");
  });
});