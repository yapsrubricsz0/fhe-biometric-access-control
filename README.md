# FHE Biometric Access Control System

A privacy-preserving biometric access control system built with Zama's Fully Homomorphic Encryption (FHE) technology on Ethereum Sepolia. This project demonstrates how encrypted biometric data can be verified on-chain without ever revealing sensitive information.

## 🌟 Overview

This system leverages Fully Homomorphic Encryption to perform biometric verification entirely on encrypted data. Users' biometric templates are encrypted client-side, stored on-chain, and matched against encrypted verification attempts—all without decrypting any sensitive biometric information.

### Key Features

- **🔐 Fully Homomorphic Encryption**: All biometric data remains encrypted during storage and computation
- **⛓️ On-Chain Verification**: Biometric matching occurs directly on the Ethereum Sepolia blockchain
- **🔒 Zero Knowledge Authentication**: Access decisions are made without exposing biometric information
- **🎯 Policy-Based Access Control**: Configurable threshold policies for different security levels
- **🌐 Decentralized Architecture**: No central authority can access or misuse biometric data
- **⚡ Modern Web3 Stack**: Built with Next.js 15, Wagmi, and Viem

## 🏗️ Technical Architecture

### Smart Contracts

The project includes two smart contract implementations:

1. **BiometricAccessControl.sol** (Real FHE)
   - Uses `@fhevm/solidity` for true homomorphic encryption operations
   - Supports encrypted biometric features (`euint64`)
   - Performs similarity matching on encrypted data
   - Implements policy-based threshold enforcement

2. **MockBiometricAccessControl.sol** (Sepolia Deployment)
   - Simulates FHE operations for testnet deployment
   - Demonstrates the same logic flow as the FHE version
   - Deployed on Ethereum Sepolia for public testing

### Frontend

Built with modern React and Web3 technologies:

- **Next.js 15**: Latest React framework with App Router
- **Wagmi & Viem**: Type-safe Ethereum interactions
- **Framer Motion**: Smooth animations and transitions
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling with dark mode support

### Workflow

1. **Biometric Capture**: User's biometric features are captured client-side
2. **Encryption**: Features are encrypted using FHE (or simulated on Sepolia)
3. **Registration**: Encrypted template is stored on-chain via smart contract
4. **Verification**: During access attempts, new biometric data is encrypted and compared on-chain
5. **Access Decision**: Smart contract computes similarity score on encrypted data and grants/denies access

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- MetaMask or compatible Web3 wallet
- Sepolia ETH for testnet deployment

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd fhe-biometric-access-control
   ```

2. **Install dependencies**
   ```bash
   npm install --force
   ```

3. **Configure environment variables**
   ```bash
   cp env.example .env
   ```
   
   Update `.env` with your values:
   ```env
   SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
   PRIVATE_KEY=your_private_key_here
   NEXT_PUBLIC_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
   NEXT_PUBLIC_CHAIN_ID=11155111
   NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS=deployed_contract_address
   ```

### Development

1. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

2. **Compile smart contracts**
   ```bash
   npm run compile
   ```

3. **Run tests**
   ```bash
   npm test
   ```

### Deployment

1. **Deploy Mock Contract to Sepolia**
   ```bash
   npm run deploy:sepolia
   ```
   
2. **Update contract address**
   - Copy the deployed contract address from the output
   - Update `NEXT_PUBLIC_MOCK_CONTRACT_ADDRESS` in `.env`

3. **Build for production**
   ```bash
   npm run build
   npm start
   ```

## 🧪 Testing

### Smart Contract Tests

The project includes comprehensive Solidity and JavaScript tests:

```bash
# Run all tests
npm test

# Run Solidity tests
npm run test:solidity

# Run mock contract tests
npm run test:mock
```

### Test Coverage

- Biometric registration and updates
- Access control verification
- Admin and policy management
- Edge cases and security scenarios
- Multi-user interactions

## 📦 Project Structure

```
.
├── app/                        # Next.js app directory
│   ├── layout.tsx             # Root layout with providers
│   ├── page.tsx               # Main landing page
│   ├── providers.tsx          # Wagmi and theme providers
│   └── globals.css            # Global styles and animations
├── components/                 # React components
│   ├── ui/                    # Reusable UI components
│   ├── access-control-panel.tsx
│   ├── biometric-scanner.tsx
│   ├── header.tsx
│   ├── theme-provider.tsx
│   ├── theme-toggle.tsx
│   └── wallet-connect.tsx
├── contracts/                  # Solidity smart contracts
│   ├── BiometricAccessControl.sol        # Real FHE contract
│   └── MockBiometricAccessControl.sol    # Sepolia mock contract
├── lib/                        # Utility libraries
│   ├── biometric-simulator.ts # Biometric data simulation
│   ├── contract.ts            # Contract ABI and address
│   ├── utils.ts               # Helper functions
│   └── wagmi.ts               # Wagmi configuration
├── hooks/                      # Custom React hooks
│   └── use-toast.ts
├── scripts/                    # Deployment scripts
│   └── deploy-mock.js
├── test/                       # Test files
│   ├── MockBiometricAccessControl.test.sol
│   └── MockBiometricAccessControl.test.js
├── hardhat.config.js          # Hardhat configuration
├── next.config.mjs            # Next.js configuration
├── tailwind.config.js         # Tailwind CSS configuration
└── tsconfig.json              # TypeScript configuration
```

## 🔧 Configuration

### Hardhat

The project uses Hardhat for smart contract development and testing:

- Solidity version: 0.8.28
- Networks: Hardhat local, Sepolia testnet
- Plugins: Hardhat Toolbox, Viem integration

### Next.js

- App Router with React Server Components
- ESM modules throughout
- Webpack configuration for Web3 compatibility

## 🎨 Features & Functionality

### Smart Contract Features

- **User Registration**: Store encrypted biometric templates on-chain
- **Biometric Update**: Modify existing templates securely
- **Access Verification**: Compare encrypted biometrics for authentication
- **Policy Management**: Create and assign access policies with custom thresholds
- **Admin Controls**: Multi-admin system for policy and user management
- **Access Logging**: Track verification attempts with encrypted results

### Frontend Features

- **Wallet Integration**: Connect with MetaMask and compatible wallets
- **Biometric Simulation**: Simulates biometric capture with visual feedback
- **Real-time Scanning**: Animated biometric scanner with progress indication
- **Dark/Light Mode**: Seamless theme switching with system preference support
- **Responsive Design**: Mobile-first design that works on all devices
- **Toast Notifications**: User feedback for all transactions and actions
- **Transaction Tracking**: Real-time transaction status updates

## 🔐 Security Considerations

### Production Deployment

⚠️ **IMPORTANT**: This is a demonstration project. For production use:

1. **Never store real biometric data unencrypted**
2. **Deploy the real FHE contract, not the mock version**
3. **Implement proper key management**
4. **Add rate limiting and anti-fraud measures**
5. **Conduct thorough security audits**
6. **Use hardware security modules for key storage**
7. **Implement proper access controls and monitoring**

### Mock Contract Limitations

The Sepolia mock contract simulates FHE operations for demonstration purposes. In production:

- Use the real `BiometricAccessControl.sol` contract
- Deploy on a network supporting Zama's FHE coprocessor
- Implement proper encryption key management
- Add additional security layers as needed

## 🛠️ Technology Stack

### Blockchain & Cryptography
- **Zama FHEVM**: Fully Homomorphic Encryption library
- **Solidity**: Smart contract programming language
- **Hardhat**: Ethereum development environment
- **Ethers.js & Viem**: Ethereum JavaScript libraries

### Frontend
- **Next.js 15**: React framework with App Router
- **TypeScript**: Type-safe JavaScript
- **Wagmi**: React hooks for Ethereum
- **TanStack Query**: Data fetching and state management
- **Framer Motion**: Animation library
- **Radix UI**: Headless UI components
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library

### Development Tools
- **ESLint**: Code linting
- **TypeScript**: Type checking
- **PostCSS & Autoprefixer**: CSS processing

## 🧩 Smart Contract Functions

### User Functions

- `registerBiometric(feature1, feature2, feature3, feature4)`: Register new biometric template
- `updateBiometric(feature1, feature2, feature3, feature4)`: Update existing template
- `requestAccess(feature1, feature2, feature3, feature4)`: Verify biometric and request access
- `getAccessResult(attemptId)`: Get result of access attempt
- `getAttemptCount()`: Get total number of access attempts

### Admin Functions

- `createAccessPolicy(name, threshold)`: Create new access policy
- `assignPolicy(user, policyId)`: Assign policy to user
- `addAdmin(address)`: Add new admin
- `removeAdmin(address)`: Remove admin
- `activatePolicy(policyId)`: Activate a policy
- `deactivatePolicy(policyId)`: Deactivate a policy

### View Functions

- `isRegistered(address)`: Check if user is registered
- `getRegistrationTime(address)`: Get user's registration timestamp
- `getUserPolicy(address)`: Get user's assigned policy
- `accessPolicies(policyId)`: Get policy details

## 📊 Use Cases

1. **Secure Facility Access**: Physical access control with on-chain audit trail
2. **Identity Verification**: KYC processes without revealing biometric data
3. **Healthcare Systems**: Patient identification with HIPAA compliance
4. **Financial Services**: Biometric authentication for high-value transactions
5. **Government Services**: Citizen authentication with privacy preservation
6. **Enterprise Systems**: Employee access with centralized policy management

## 🤝 Contributing

This is a demonstration project. Key areas for enhancement:

- Integration with real biometric sensors
- Multi-factor authentication support
- Advanced policy engine
- Audit and compliance features
- Performance optimizations
- Additional encryption schemes

## 📝 Notes

### FHE Contract

The real FHE contract (`BiometricAccessControl.sol`) uses genuine homomorphic encryption operations. It is designed to run on networks with Zama's FHE coprocessor support. The mock version is provided for testing on standard EVM networks like Sepolia.

### Biometric Simulation

The frontend simulates biometric capture using random data generation. In a production system, this would integrate with actual biometric sensors (fingerprint readers, facial recognition cameras, etc.).

### Gas Optimization

FHE operations are computationally intensive. The contracts are optimized for minimal gas usage while maintaining security. Future versions may include Layer 2 solutions for additional cost savings.


## ⚖️ Disclaimer

This project is for educational and demonstration purposes. It showcases the potential of FHE for privacy-preserving biometric authentication. Do not use this code in production without proper security audits, testing, and compliance verification.
