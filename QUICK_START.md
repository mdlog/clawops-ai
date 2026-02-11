# ⚡ ClawOps AI - Quick Start Guide

## 30-Second Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cd apps/web
cp .env.example .env.local
# Edit .env.local with your ANTHROPIC_API_KEY

# 3. Start dev server
npm run dev

# Open http://localhost:3000
```

## First Time Testing

### 1. Connect Wallet
- Click **"CONNECT WALLET"** button in header
- Approve in MetaMask
- See wallet address and balance

### 2. Test AI Conversation
Type in chat:
- `hello` → Claude introduces ClawOps AI
- `help` → Shows available commands
- `what can you do?` → Explains capabilities

### 3. Test Transfer (with testnet BNB)

Get tBNB from faucet:
- https://testnet.binance.org/faucet

Then type:
```
Send 0.01 BNB to 0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18
```

Follow these steps:
1. ✅ Review AI response
2. 📋 Click "EXECUTE" to see transaction plan
3. ✅ Review safety checks & simulation
4. 🔐 Click "CONFIRM & SIGN"
5. 🪙 Sign in MetaMask
6. ⏳ Wait for confirmation
7. ✅ See tx hash

## Project Structure

```
Bnb-vibe-coding/
├── README.md                 # Full documentation
├── DEPLOYMENT.md             # Deployment checklist
├── QUICK_START.md           # This file
├── packages/
│   ├── contracts/           # Smart contracts
│   │   ├── contracts/AgentExecutor.sol
│   │   ├── test/            # 17 tests (all passing)
│   │   └── scripts/deploy.ts
│   └── shared/              # Types & constants
└── apps/
    └── web/                 # Next.js frontend
        ├── src/
        │   ├── app/         # Chat UI
        │   ├── server/      # Claude API integration
        │   └── components/  # UI components
        └── .env.example     # Copy to .env.local
```

## Available Commands

| Command | Effect |
|---------|--------|
| `hello`, `hi`, `hey`, `hallo` | Greeting response |
| `help` | Shows available commands |
| `Send 0.01 BNB to 0x...` | Transfer BNB |
| `Transfer 0.05 BNB to 0x...` | Same as send |
| `Approve USDT for 0x...` | Token approval |

## API Keys Needed

### 1. Anthropic Claude API Key (Required)

Get from: https://console.anthropic.com/account/keys

```env
ANTHROPIC_API_KEY=sk-ant-api03-...
```

### 2. WalletConnect Project ID (Optional for Dev)

For production, get from: https://cloud.walletconnect.com/

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=demo_project_id  # Dev default
```

## Components Overview

### 🎨 UI Layout
- **Header**: Logo, title, network indicator, Connect button
- **Sidebar**: Quick actions, wallet info, recent tx, safety limits
- **Chat Area**: AI conversation + transaction confirmation
- **Footer**: Project info

### 🤖 AI Backend
- Claude API parses natural language → structured actions
- Safety checks validate transactions
- eth_call simulation previews results
- Smart contract executes signed transactions

### 🔒 Smart Contract
- `AgentExecutor.sol` - Main execution contract
- `DummyStaking.sol` - Bonus staking demo
- OpenZeppelin for security (AccessControl, Pausable, ReentrancyGuard)

## Troubleshooting

### Button not visible?
- [ ] Dev server running? Check terminal for `Ready in ...ms`
- [ ] Browser cache? Clear with Ctrl+Shift+Delete
- [ ] Wallet installed? Get MetaMask from metamask.io

### Can't connect wallet?
- [ ] MetaMask installed and unlocked?
- [ ] On BSC Testnet network? (Click network selector in MetaMask)
- [ ] Try refreshing page

### Transfer not working?
- [ ] Have tBNB? Get from https://testnet.binance.org/faucet
- [ ] Valid recipient address? Should be 0x + 40 hex chars
- [ ] Amount valid? Format: "0.01 BNB"
- [ ] Claude API key working? Check env var is set

### "Module not found" errors?
- [ ] Run `npm install` in root
- [ ] Delete `node_modules` and `.next`, reinstall
- [ ] Check Node.js version: `node --version` (should be 18+)

## Next Steps

1. ✅ Test on testnet locally
2. 📋 Deploy smart contract to testnet (see DEPLOYMENT.md)
3. 🚀 Deploy to Vercel for online testing
4. 🔐 Set up production environment
5. 📊 Monitor Claude API usage
6. 🎉 Submit to DoraHacks!

## Useful Links

- **Smart Contract Deployment**: See `DEPLOYMENT.md`
- **Full Documentation**: See `README.md`
- **Architecture**: `claw_ops_ai_full_architecture.md`
- **BSCScan Testnet**: https://testnet.bscscan.com/
- **MetaMask**: https://metamask.io/
- **Faucet**: https://testnet.binance.org/faucet

## Support

Having issues? Check:
1. Console for errors: F12 → Console tab
2. Terminal for build errors
3. `.env.local` has all required keys
4. Network is BSC Testnet (chainId 97)

---

**Ready to test?** Run `npm run dev` in `apps/web/` and open `http://localhost:3000` 🚀
