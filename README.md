# ClawOps AI - Autonomous On-Chain Agent

🚀 **AI Agent for safe on-chain operations on BNB Chain (BSC Testnet)**

An autonomous agent powered by Claude AI that executes blockchain operations using natural language. All transactions are validated, simulated, and require user confirmation before execution.

## 🎯 Features

- **Natural Language Commands** - "Send 0.01 BNB to 0x..." or "Approve USDT for spending"
- **Claude AI Integration** - 100% pure Claude API for intent parsing (no mocks)
- **Safety Engine** - Address validation, amount limits, blocklist checking
- **Transaction Simulation** - Preview gas costs and risks before execution
- **Smart Contract Security** - All operations routed through AgentExecutor contract
- **Cyberpunk UI** - Neon green + cyan theme with glassmorphism design

## 📋 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 15, wagmi v2, RainbowKit v2, Tailwind CSS |
| **AI Backend** | Anthropic Claude API with tool_use |
| **Smart Contracts** | Hardhat, Solidity 0.8.24, OpenZeppelin |
| **Blockchain** | BNB Chain Testnet (chainId 97) |

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Anthropic API key (from [console.anthropic.com](https://console.anthropic.com))
- MetaMask or other Web3 wallet

### Setup

```bash
# Install dependencies
npm install

# Configure environment
cp apps/web/.env.example apps/web/.env.local
# Edit .env.local with your API keys

# Start dev server
cd apps/web
npm run dev
```

Visit `http://localhost:3000`

## 🔑 Environment Variables

Create `apps/web/.env.local`:

```env
# Anthropic Claude API Key (required)
# Get from: https://console.anthropic.com/account/keys
ANTHROPIC_API_KEY=sk-ant-api03-...

# WalletConnect Project ID (recommended for production)
# Get from: https://cloud.walletconnect.com/
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id

# Deployed AgentExecutor contract address
# Leave as 0x0... until contract is deployed
NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS=0x0000000000000000000000000000000000000000

# BSC Testnet RPC URL (can be customized)
NEXT_PUBLIC_BSC_TESTNET_RPC=https://data-seed-prebsc-1-s1.bnbchain.org:8545
```

## 📁 Project Structure

```
Bnb-vibe-coding/
├── packages/
│   ├── contracts/           # Smart contracts (Hardhat)
│   │   ├── contracts/
│   │   │   ├── AgentExecutor.sol
│   │   │   └── DummyStaking.sol
│   │   ├── test/
│   │   └── scripts/
│   └── shared/              # Shared types & constants
│       └── src/
│           ├── types.ts
│           ├── constants.ts
│           └── abi.ts
└── apps/
    └── web/                 # Next.js frontend
        ├── src/
        │   ├── app/         # App router
        │   ├── components/
        │   │   ├── chat/    # Chat UI
        │   │   ├── tx/      # Transaction components
        │   │   └── layout/  # Sidebar
        │   ├── server/      # Backend logic
        │   │   ├── claude.ts
        │   │   ├── tools.ts
        │   │   └── intent-parser.ts
        │   └── lib/         # Utilities
        └── .env.example
```

## 🎮 Usage

1. **Connect Wallet** - Click "CONNECT WALLET" in the header
2. **Type Command** - Enter a natural language command:
   - `Send 0.01 BNB to 0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18`
   - `Transfer 0.005 BNB to 0xABC...DEF`
   - `Approve USDT for 0xSpender...`
3. **Review & Confirm** - Check transaction details and confirm
4. **Execute** - Sign with your wallet, transaction executed on-chain

## 🛡️ Safety Features

- **Daily Limit**: 1.0 BNB per day
- **Per-Transaction Limit**: 0.5 BNB max
- **Gas Limit**: 500k gas
- **Address Validation**: Checks for zero address and blocklist
- **Risk Detection**: Flags unlimited approvals and suspicious addresses
- **Simulation**: eth_call preview before execution

## 📦 Smart Contracts

### AgentExecutor.sol

Main contract that executes all operations:
- `execute(to, value, data)` - Execute transaction
- `setDailyLimit(amount)` - Update daily limit
- `pause()/unpause()` - Emergency controls
- Role-based access control via OpenZeppelin

### Deployed Addresses

Currently: **NOT DEPLOYED** (address in .env is placeholder)

To deploy:
```bash
cd packages/contracts
npx hardhat run scripts/deploy.ts --network bscTestnet
# Update NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS in .env.local
```

## 🧪 Testing

### Run Contract Tests

```bash
cd packages/contracts
npm test
# All 17 tests should pass
```

### Manual Testing

1. Connect wallet
2. Type greeting: `hello` → Claude AI responds with welcome message
3. Type transfer: `Send 0.01 BNB to 0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18`
4. Review plan and confirm
5. Sign transaction in wallet modal

## 🔐 Security Considerations

- **API Key Management** - Never commit `.env.local` to git (use `.env.example`)
- **Private Keys** - Never store private keys in code or env files
- **Smart Contract Audits** - Review AgentExecutor.sol before mainnet deployment
- **Rate Limiting** - Implement on production API routes
- **Validator Nodes** - Use trusted RPC endpoints

## 🚀 Deployment

### To Mainnet

1. Deploy AgentExecutor to mainnet
2. Update contract address in `.env.local`
3. Update WalletConnect project ID for mainnet
4. Test thoroughly on testnet first
5. Deploy frontend to Vercel/Netlify

### Environment for Mainnet

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_mainnet_project_id
NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS=0x... # mainnet address
# Update RPC URL if using custom endpoint
```

## 📚 API Endpoints

### POST `/api/agent`

Parse command and return action plan.

```bash
curl -X POST http://localhost:3000/api/agent \
  -H "Content-Type: application/json" \
  -d '{
    "command": "Send 0.01 BNB to 0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18",
    "walletAddress": "0x..."
  }'
```

Response:
```json
{
  "success": true,
  "action": {
    "type": "TRANSFER_NATIVE",
    "params": {
      "to": "0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18",
      "amount": "0.01"
    },
    "description": "Transfer 0.01 BNB to 0x742d...bD18..."
  },
  "safetyChecks": {...},
  "simulation": {...},
  "txPlan": {...}
}
```

## 🤝 Contributing

This is a DoraHacks hackathon project (Agent track, BNB Chain). Contributions welcome!

## 📄 License

MIT

## 🙋 Support

- **Documentation**: See architecture.md
- **Issues**: GitHub Issues
- **Discord**: [DoraHacks Community](https://discord.gg/dorahacks)

---

**Made with ❤️ for DoraHacks Hackathon 2026**
