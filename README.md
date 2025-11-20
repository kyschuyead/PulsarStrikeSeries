# Pulsar Strike Series

<div align="center">

**Privacy-Preserving Prediction Markets on Ethereum**

[![Live Demo](https://img.shields.io/badge/Live-Demo-success?style=for-the-badge)](https://pulsarstrikeseries.vercel.app/)
[![Ethereum](https://img.shields.io/badge/Ethereum-Sepolia-3C3C3D?style=for-the-badge&logo=ethereum)](https://sepolia.etherscan.io/)
[![Zama](https://img.shields.io/badge/Powered%20by-Zama%20fhEVM-blue?style=for-the-badge)](https://www.zama.ai/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](./LICENSE)

[🎬 Watch Demo Video](./demo.mp4) • [🚀 Live App](https://pulsarstrikeseries.vercel.app/) • [📖 Documentation](#documentation)

</div>

---

## 📖 Table of Contents

- [Overview](#overview)
- [Demo Video](#demo-video)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [How It Works](#how-it-works)
- [Smart Contract](#smart-contract)
- [FHE Integration](#fhe-integration)
- [Getting Started](#getting-started)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## 🌟 Overview

**Pulsar Strike Series** is a decentralized prediction market platform that leverages **Fully Homomorphic Encryption (FHE)** to enable completely private voting on future events. Built on Ethereum Sepolia testnet using Zama's fhEVM, it allows users to place encrypted YES/NO predictions on various markets while keeping their choices completely confidential until market resolution.

### What Makes It Unique?

Unlike traditional prediction markets where votes are publicly visible on-chain, Pulsar Strike Series ensures:

- **Complete Vote Privacy**: All votes are encrypted using FHE and remain hidden until market resolution
- **Zero Knowledge of Odds**: Live odds cannot be calculated during voting period, preventing strategic manipulation
- **Trustless Resolution**: Cryptographic proofs ensure vote counts cannot be manipulated
- **Binary Simplicity**: Pure YES/NO predictions without complex share weighting or liquidity pools

---

## 🎬 Demo Video

<div align="center">

https://github.com/user-attachments/assets/your-video-id-here

**[📥 Download Full Demo Video](./demo.mp4)**

*Watch how users create markets, cast encrypted votes, and reveal results using FHE technology*

</div>

---

## ✨ Key Features

### 🔒 Privacy-First Design
- **Encrypted Votes**: Every vote is encrypted using Zama's FHE before submission
- **Private Until Reveal**: Vote distribution remains completely hidden during active voting period
- **No Front-Running**: Impossible to see market sentiment and adjust strategy accordingly

### 🎯 Market Creation & Management
- **Permissionless Markets**: Anyone can create a prediction market on any topic
- **Flexible Duration**: Markets can run from 5 minutes to 30 days
- **Category System**: Organize markets by topics (Crypto, Sports, Politics, etc.)
- **Oracle Support**: Integration with external data sources via URI references

### 📊 Transparent Resolution
- **Two-Phase Reveal**: Prepare decryption → Submit decrypted values with proofs
- **Cryptographic Verification**: fhEVM validates all decrypted vote counts
- **Creator Resolution**: Market creator determines final outcome based on revealed votes
- **Immutable Results**: All outcomes are recorded permanently on-chain

### 💎 User Experience
- **Wallet Integration**: Seamless connection via RainbowKit (MetaMask, WalletConnect, etc.)
- **Real-time Updates**: Live market status and transaction monitoring
- **Transaction Tracking**: Etherscan links for all blockchain interactions
- **Responsive Design**: Works on desktop and mobile devices

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Frontend (React)                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Market List │  │ Market Detail│  │ User Profile │     │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘     │
│         │                  │                  │              │
│         └──────────────────┼──────────────────┘              │
│                            │                                 │
│                   ┌────────▼────────┐                       │
│                   │   wagmi/viem    │                       │
│                   │  RainbowKit     │                       │
│                   └────────┬────────┘                       │
└────────────────────────────┼──────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  Zama FHE SDK   │
                    │  (Encryption)   │
                    └────────┬────────┘
                             │
┌────────────────────────────┼──────────────────────────────┐
│                   Ethereum Sepolia Testnet                 │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐ │
│  │         PulsarStrikeSeries.sol                        │ │
│  │                                                        │ │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │ │
│  │  │  Market    │  │   Voting   │  │   Reveal   │     │ │
│  │  │  Creation  │  │   Logic    │  │   System   │     │ │
│  │  └────────────┘  └────────────┘  └────────────┘     │ │
│  │                                                        │ │
│  │         ┌────────────────────────────┐               │ │
│  │         │    Zama fhEVM Library      │               │ │
│  │         │  (FHE Operations On-Chain) │               │ │
│  │         └────────────────────────────┘               │ │
│  └──────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
User Action          →  Frontend Encryption  →  Smart Contract  →  Blockchain Storage
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Create Market     →  Market Parameters    →  createMarket()  →  Market struct stored
2. Cast Vote        →  FHE.encrypt(bool)     →  castEncryptedVote() →  euint64 accumulated
3. Prepare Reveal   →  N/A                   →  prepareReveal()  →  Handles generated
4. Submit Reveal    →  FHE.publicDecrypt()   →  submitReveal()   →  Clear values verified
5. Resolve Market   →  Outcome selection     →  resolveMarket()  →  Final result recorded
```

---

## 🛠️ Technology Stack

### Smart Contract Layer
- **Solidity**: `0.8.24` with optimizer enabled and `viaIR` compilation
- **Zama fhEVM**: `v0.9.1` - Fully Homomorphic Encryption library
- **Hardhat**: Development environment and testing framework
- **OpenZeppelin**: Industry-standard smart contract patterns

### Frontend Layer
- **React**: `18.3.1` with TypeScript for type safety
- **Vite**: Lightning-fast build tool and dev server
- **wagmi**: `3.0.1` - React hooks for Ethereum
- **viem**: Low-level Ethereum interactions
- **RainbowKit**: `2.2.9` - Beautiful wallet connection UI
- **Ant Design**: `5.23.3` - Enterprise-grade UI components
- **TanStack Query**: Data fetching and caching

### Encryption & Privacy
- **Zama Relayer SDK**: `0.3.0-5` - Client-side FHE encryption
- **fhEVM Sepolia**: Testnet with FHE precompiles enabled
- **Encrypted Types**: `ebool`, `euint64` for on-chain privacy

### Deployment & Infrastructure
- **Vercel**: Frontend hosting with CDN distribution
- **Ethereum Sepolia**: EVM-compatible testnet
- **IPFS**: Decentralized storage for oracle data (optional)

---

## 🔄 How It Works

### Market Lifecycle

#### Phase 1: Market Creation (Permissionless)

```solidity
function createMarket(
    string calldata marketId,
    string calldata question,
    string calldata category,
    string calldata oracleURI,
    uint256 duration
) external
```

**Anyone can create a market by providing:**
- Unique market identifier
- Clear question (e.g., "Will ETH hit $5000 by end of 2025?")
- Category classification
- Oracle URI for result verification
- Duration between 5 minutes and 30 days

**On-chain initialization:**
```solidity
m.yesVotes = FHE.asEuint64(0);  // Encrypted counter initialized to 0
m.noVotes = FHE.asEuint64(0);   // Encrypted counter initialized to 0
```

#### Phase 2: Encrypted Voting (Private)

```solidity
function castEncryptedVote(
    string calldata marketId,
    externalEbool encryptedChoice,
    bytes calldata proof
) external
```

**User voting process:**

1. **Frontend**: User selects YES or NO
2. **FHE SDK**: Encrypts boolean choice into `externalEbool`
   ```javascript
   const { voteHandle, proof } = await encryptVote(voteYes, userAddress);
   ```
3. **Smart Contract**: Validates and accumulates encrypted vote
   ```solidity
   ebool choice = FHE.asEbool(encryptedChoice, proof);
   euint64 one = FHE.asEuint64(1);
   euint64 zero = FHE.asEuint64(0);

   // If choice == true: add 1 to yesVotes, else add 1 to noVotes
   m.yesVotes = m.yesVotes + FHE.select(choice, one, zero);
   m.noVotes = m.noVotes + FHE.select(choice, zero, one);
   ```

**Privacy guarantees:**
- Vote choice is encrypted on client before transmission
- Smart contract never sees plaintext vote
- Accumulated totals remain encrypted until reveal phase
- No way to determine current market odds

#### Phase 3: Decryption Preparation (Anyone can trigger)

```solidity
function prepareReveal(string calldata marketId) external
```

**After market lock time expires:**
- Makes encrypted vote counters eligible for decryption
- Generates handles for both YES and NO vote totals
- Handles are required for the relayer to decrypt values

```solidity
m.yesHandle = FHE.publicDecryptHandle(m.yesVotes);
m.noHandle = FHE.publicDecryptHandle(m.noVotes);
m.decryptable = true;
```

#### Phase 4: Value Submission (With Cryptographic Proof)

```solidity
function submitReveal(
    string calldata marketId,
    bytes calldata clearValues,
    bytes calldata proof
) external
```

**Decryption and verification:**

1. **Off-chain**: Relayer decrypts both handles using fhEVM gateway
   ```javascript
   const { values, abiEncoded, proof } = await publicDecryptHandles([yesHandle, noHandle]);
   ```

2. **On-chain**: Contract verifies authenticity using ZKSNARK proofs
   ```solidity
   bytes32[] memory handles = new bytes32[](2);
   handles[0] = m.yesHandle;
   handles[1] = m.noHandle;
   FHE.checkSignatures(handles, clearValues, proof);
   ```

3. **Storage**: Clear values are permanently recorded
   ```solidity
   m.revealedYes = totals[0];
   m.revealedNo = totals[1];
   m.revealed = true;
   ```

#### Phase 5: Market Resolution (Creator only)

```solidity
function resolveMarket(
    string calldata marketId,
    bool outcomeYes
) external
```

**Final outcome determination:**
- Only market creator can resolve
- Creator reviews revealed vote counts and external oracle data
- Sets final outcome (YES or NO)
- Emits `MarketResolved` event for downstream applications

---

## 📜 Smart Contract

### Core Contract: `PulsarStrikeSeries.sol`

#### State Variables

```solidity
struct Market {
    bool exists;
    string marketId;
    string question;
    string category;
    string oracleURI;
    address creator;
    uint256 createdAt;
    uint256 lockTime;
    euint64 yesVotes;      // Encrypted YES vote counter
    euint64 noVotes;       // Encrypted NO vote counter
    bytes32 yesHandle;     // Handle for YES decryption
    bytes32 noHandle;      // Handle for NO decryption
    uint64 revealedYes;    // Decrypted YES vote count
    uint64 revealedNo;     // Decrypted NO vote count
    bool decryptable;      // Can be decrypted now?
    bool revealed;         // Values have been revealed?
    bool resolved;         // Final outcome determined?
    bool outcomeYes;       // TRUE if YES won, FALSE if NO won
}

mapping(string => Market) private markets;
mapping(string => mapping(address => bool)) private hasVoted;
string[] private marketIds;
```

#### Events

```solidity
event MarketCreated(string indexed marketId, address indexed creator, uint256 lockTime);
event VoteSubmitted(string indexed marketId, address indexed voter);
event RevealPrepared(string indexed marketId, bytes32 yesHandle, bytes32 noHandle);
event VotesRevealed(string indexed marketId, uint64 yesVotes, uint64 noVotes);
event MarketResolved(string indexed marketId, bool outcomeYes);
```

#### Access Control

| Function | Permission | Restrictions |
|----------|-----------|--------------|
| `createMarket` | Anyone | Unique marketId, valid duration |
| `castEncryptedVote` | Anyone | Before lock time, one vote per address |
| `prepareReveal` | Anyone | After lock time, before revealed |
| `submitReveal` | Anyone | After prepare, with valid proof |
| `resolveMarket` | Creator only | After reveal, not already resolved |

#### Gas Optimization

- `viaIR` compilation for better optimization
- String storage minimized through efficient struct packing
- External function calls preferred over public
- Events used for off-chain data indexing

---

## 🔐 FHE Integration

### Encryption Flow (Client-Side)

```typescript
// 1. Initialize FHE SDK
await initializeFHE();

// 2. Create encrypted input for contract
const instance = getFHEInstance();
const input = instance.createEncryptedInput(contractAddress, userAddress);

// 3. Add boolean vote choice
input.addBool(voteYes);  // true for YES, false for NO

// 4. Encrypt and generate proof
const { handles, inputProof } = await input.encrypt();

// 5. Submit to contract
const voteHandle = bytesToHex(handles[0]);
const proof = bytesToHex(inputProof);
```

### Decryption Flow (Relayer)

```typescript
// 1. Request public decryption from fhEVM gateway
const result = await instance.publicDecrypt([yesHandle, noHandle]);

// 2. Extract clear values and proof
const clearValues = result.clearValues;  // { yesHandle: 42, noHandle: 38 }
const abiEncoded = result.abiEncodedClearValues;
const decryptionProof = result.decryptionProof;

// 3. Submit to contract for verification
await contract.submitReveal(marketId, abiEncoded, decryptionProof);
```

### FHE Operations (On-Chain)

```solidity
// Encrypted arithmetic
euint64 sum = FHE.add(a, b);

// Encrypted conditional
euint64 result = FHE.select(condition, ifTrue, ifFalse);

// Type casting
ebool choice = FHE.asEbool(encryptedInput, proof);

// Decryption preparation
bytes32 handle = FHE.publicDecryptHandle(encrypted Value);

// Signature verification
FHE.checkSignatures(handles, clearValues, proof);
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js**: v18+ and npm/yarn
- **Wallet**: MetaMask or any WalletConnect-compatible wallet
- **Sepolia ETH**: Get testnet ETH from [faucet](https://sepoliafaucet.com/)
- **Stake Tokens**: Required for FHE operations on Sepolia

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/PulsarStrikeSeries.git
cd PulsarStrikeSeries

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
```

### Environment Configuration

Create a `.env` file in the project root:

```env
# Blockchain Configuration
SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
PRIVATE_KEY=your_private_key_here

# Contract Addresses (after deployment)
CONTRACT_ADDRESS=0x...

# Optional: Stake Token for FHE operations
STAKE_TOKEN=0x7ABDC2FF0966359e327Ef8f749fBB659eE2ba59C
```

### Smart Contract Development

```bash
# Compile contracts
npm run compile

# Run tests
npm test

# Run tests with gas reporting
npm run test:gas

# Deploy to Sepolia
npm run deploy
```

### Frontend Development

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## 🧪 Testing

### Test Suite Coverage

The project includes comprehensive unit tests covering all smart contract functionality:

```
  PulsarStrikeSeries
    ✓ Deployment (2 tests)
    ✓ Market Creation (5 tests)
    ✓ Voting (3 tests)
    ✓ Market Resolution (2 tests)
    ✓ Multiple Markets (2 tests)
    ✓ Edge Cases (4 tests)
    ✓ Access Control (2 tests)

  20 passing (250ms)
```

### Running Tests

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage

# Run with gas reporting
npm run test:gas
```

### Test Configuration

Tests use Hardhat's FHE mocking capabilities:

```javascript
// hardhat.config.cjs
module.exports = {
  fhevm: {
    mock: true  // Enable FHE mocking for tests
  }
};
```

---

## 🚢 Deployment

### Smart Contract Deployment

```bash
# Compile contracts
npm run compile

# Deploy to Sepolia testnet
SEPOLIA_RPC_URL="your_rpc_url" \
PRIVATE_KEY="your_private_key" \
npm run deploy
```

### Frontend Deployment (Vercel)

```bash
# Install Vercel CLI
npm install -g vercel

# Build frontend
cd frontend && npm run build

# Deploy to Vercel
vercel --prod
```

### Live Deployments

- **Frontend**: [https://pulsarstrikeseries.vercel.app/](https://pulsarstrikeseries.vercel.app/)
- **Smart Contract**: Deployed on Ethereum Sepolia
- **Network**: Sepolia Testnet (Chain ID: 11155111)

---

## 🔒 Security Considerations

### Cryptographic Security

- **FHE Encryption**: Military-grade encryption using Zama's fhEVM
- **Zero-Knowledge Proofs**: All decryption operations verified with ZK-SNARKs
- **Signature Verification**: `FHE.checkSignatures()` prevents data manipulation

### Smart Contract Security

- **Reentrancy Protection**: No external calls before state changes
- **Access Control**: Role-based permissions for sensitive operations
- **Integer Overflow**: Solidity 0.8.24 built-in protection
- **Input Validation**: All parameters validated before processing

### Known Limitations

1. **Oracle Trust**: Market resolution depends on creator's honesty
2. **Gas Costs**: FHE operations are more expensive than standard EVM operations
3. **Testnet Only**: Currently deployed on Sepolia testnet
4. **No Economic Incentives**: This is a voting system, not a financial betting platform

### Best Practices

- Never share private keys or mnemonic phrases
- Verify contract addresses before interacting
- Test with small amounts first
- Use hardware wallets for production deployments

---

## 🗺️ Roadmap

### Phase 1: Core Functionality ✅
- [x] Smart contract development with FHE integration
- [x] Frontend application with wallet integration
- [x] Encrypted voting mechanism
- [x] Decryption and reveal workflow
- [x] Market resolution system

### Phase 2: Testing & Optimization ✅
- [x] Comprehensive unit tests (20 tests passing)
- [x] Gas optimization analysis
- [x] Security audit preparation
- [x] Frontend responsiveness
- [x] Transaction monitoring

### Phase 3: Deployment & Launch ✅
- [x] Sepolia testnet deployment
- [x] Frontend deployment on Vercel
- [x] Demo video production
- [x] Documentation completion
- [x] Community testing phase

### Phase 4: Future Enhancements 🚧
- [ ] Oracle integration (Chainlink, UMA)
- [ ] Economic incentives for voters
- [ ] Market categorization and search
- [ ] User reputation system
- [ ] Mobile application (React Native)
- [ ] Multi-chain deployment
- [ ] DAO governance for platform parameters
- [ ] Advanced analytics dashboard

---

## 📚 Documentation

### Additional Resources

- [Test Documentation](./test/README.md) - Detailed testing guide
- [Smart Contract Source](./contracts/PulsarStrikeSeries.sol) - Annotated contract code
- [Frontend Architecture](./frontend/README.md) - React app structure
- [Zama fhEVM Docs](https://docs.zama.ai/fhevm) - FHE encryption library
- [Hardhat Documentation](https://hardhat.org/docs) - Development environment

### API Reference

#### Market Queries

```solidity
// Get market details
function getMarket(string calldata marketId)
    external view returns (
        string question,
        string category,
        string oracleURI,
        address creator,
        uint256 createdAt,
        uint256 lockTime,
        bool decryptable,
        bool revealed,
        bool resolved,
        bool outcomeYes,
        uint64 revealedYes,
        uint64 revealedNo
    )

// List all market IDs
function listMarkets() external view returns (string[] memory)
```

#### Market Constants

```solidity
uint256 public constant MIN_DURATION = 5 minutes;
uint256 public constant MAX_DURATION = 30 days;
```

---

## 🤝 Contributing

We welcome contributions from the community! Here's how you can help:

### Ways to Contribute

1. **Report Bugs**: Open an issue describing the problem
2. **Suggest Features**: Share ideas for improvements
3. **Submit Pull Requests**: Fix bugs or add features
4. **Improve Documentation**: Help others understand the project
5. **Test & Review**: Try the app and provide feedback

### Development Process

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style

- Follow existing code patterns
- Add comments for complex logic
- Update tests for new features
- Run linter before committing

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Zama AI**: For the incredible fhEVM technology enabling on-chain privacy
- **Ethereum Foundation**: For building the infrastructure we rely on
- **RainbowKit Team**: For beautiful wallet connection UX
- **OpenZeppelin**: For secure smart contract patterns
- **Hardhat Team**: For excellent development tools

---

## 📞 Contact & Support

- **Live Demo**: [https://pulsarstrikeseries.vercel.app/](https://pulsarstrikeseries.vercel.app/)
- **Issues**: [GitHub Issues](https://github.com/yourusername/PulsarStrikeSeries/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/PulsarStrikeSeries/discussions)

---

<div align="center">

**Built with ❤️ using Zama fhEVM**

[🌟 Star this repository](https://github.com/yourusername/PulsarStrikeSeries) if you found it useful!

</div>
