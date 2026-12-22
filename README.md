
# RentChain

![Views](https://visitor-badge.laobi.icu/badge?page_id=ahmetsarlak.RentChain&left_color=555555&right_color=10b981)
![Stars](https://img.shields.io/github/stars/ahmetsarlak/RentChain?style=flat&color=10b981)
![Last Commit](https://img.shields.io/github/last-commit/ahmetsarlak/RentChain/development?style=flat&color=10b981)

A decentralised rental and deposit management application built on Ethereum.

RentChain uses smart contracts to manage rental agreements, security deposits, rent payments and disputes between landlords and tenants.

Currently in development. The latest changes are available on the [development](https://github.com/ahmetsarlak/RentChain/tree/development) branch.

## Preview

![RentChain Dashboard](docs/images/rentchain_dark.png)

<details>
<summary>Light theme</summary>

![RentChain Light Theme](docs/images/rentchain_light.png)

</details>

## Features

**Smart Contracts**

- Rental agreements
- Security deposit escrow
- Monthly rent payments
- Arbitrator-based dispute resolution
- Contract termination and deposit refunds

**Frontend**

- MetaMask wallet integration
- Automatic network detection
- Wallet-based role detection
- Contract state management
- Light and dark themes
- Responsive dashboard

## Tech Stack

| Frontend | Blockchain | Testing |
| --- | --- | --- |
| React | Solidity | Vitest |
| Vite | Ethereum | React Testing Library |
| React Router | Hardhat 2 | Mocha |
| Motion | Ethers.js | Chai |
| Lucide React | | |

## Architecture

```text
React Application
       │
       ├── Wallet Context
       ├── Contract Context
       └── Transaction Service
                │
             Ethers.js
                │
             MetaMask
                │
         Ethereum Network
                │
         RentContract.sol
```

The frontend handles wallet connections and contract state. The smart contract enforces rental agreement rules, access permissions and fund distribution.

### Roles

| Role | Permissions |
| --- | --- |
| Landlord | Deploy contracts, receive rent, raise disputes |
| Tenant | Lock deposits, pay rent, raise disputes |
| Arbitrator | Resolve disputes and distribute deposits |
| Observer | View contract information |

## Getting Started

### Requirements

- Node.js
- npm
- Git
- MetaMask

### Installation

```bash
git clone https://github.com/ahmetsarlak/RentChain.git
cd RentChain
git switch development
npm ci
```

### Local Blockchain

Start the Hardhat network:

```bash
npx hardhat node
```

Keep the network running and deploy the contract from a separate terminal:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### Environment Variables

Create a `.env` file inside the `frontend` directory:

```env
VITE_RENT_CONTRACT_ADDRESS=YOUR_CONTRACT_ADDRESS
VITE_CHAIN_ID=31337
```

Replace `YOUR_CONTRACT_ADDRESS` with the address returned by the deployment script.

### Run the Application

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

### Wallet Configuration

Add the local Hardhat network to MetaMask:

| Setting | Value |
| --- | --- |
| Network Name | RentChain Local |
| RPC URL | http://127.0.0.1:8545 |
| Chain ID | 31337 |
| Currency Symbol | ETH |

Import the appropriate Hardhat test account into MetaMask and connect your wallet.

Restarting the local blockchain resets its state. Redeploy the contract and update the frontend configuration if necessary.

## Project Structure

```text
RentChain/
├── contracts/
│   └── RentContract.sol
├── scripts/
│   └── deploy.js
├── test/
│   └── RentContract.test.js
├── docs/
│   └── images/
│       ├── rentchain_dark.png
│       └── rentchain_light.png
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── contracts/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.mjs
├── hardhat.config.cjs
├── package.json
└── README.md
```

## Testing

Run smart contract tests from the project root:

```bash
npm test
```

Generate a smart contract coverage report:

```bash
npx hardhat coverage
```

Run frontend tests:

```bash
cd frontend
npm test
```

### Test Results

| Suite | Passed |
| --- | ---: |
| Smart Contracts | 36/36 |
| Frontend | 17/17 |
| **Total** | **53/53** |

### Smart Contract Coverage

| Statements | Branches | Functions | Lines |
| ---: | ---: | ---: | ---: |
| 100% | 90% | 100% | 100% |

Results are based on the latest recorded local test runs.

## Build

```bash
cd frontend
npm run build
```

The production build is generated in `frontend/dist`.

## Roadmap

- [x] Smart contract implementation
- [x] Contract validation and testing
- [x] Frontend migration to Vite
- [x] Dashboard redesign
- [x] MetaMask integration
- [x] Network and role detection
- [x] Contract state management
- [x] Transaction management infrastructure
- [x] Frontend tests
- [ ] Transaction notifications
- [ ] Deposit management interface
- [ ] Payment management interface
- [ ] Contract creation interface
- [ ] Dispute resolution interface
- [ ] Transaction history
- [ ] Role-specific dashboards
- [ ] Application settings
- [ ] End-to-end testing
- [ ] Security review
- [ ] CI/CD
- [ ] Testnet deployment

## Security

Private keys are not stored in the frontend. Transaction signing is handled by the connected wallet.

Hardhat test accounts are publicly known and must only be used for local development. Never store private keys in Vite environment variables.

The smart contracts have not been independently audited. RentChain is not intended for use with real funds at its current stage.

## Contributing

Issues and pull requests are welcome. For major changes, please open an issue first.

## Author

[Ahmet Sarlak](https://github.com/ahmetsarlak)
