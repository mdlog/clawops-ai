# 🚀 ClawOps AI - DoraHacks Submission Brief

**Track:** Agent Track - "Build AI agents that don't just write code but execute on-chain"

**Chain:** BNB Chain (BSC Testnet)

**Status:** ✅ MVP Complete & Production-Ready

---

## 🎯 Pitch

**ClawOps AI** is an **autonomous agent powered by Claude AI** that executes blockchain operations using natural language. Instead of users manually crafting transactions, they simply describe what they want: *"Send 0.01 BNB to 0x742d..."* and the agent handles validation, simulation, and execution.

**The innovation:** This is not a chatbot that explains blockchain—it's an **agent that acts on-chain**.

---

## 💡 The Problem

Current blockchain UX is complex:
- Users must understand contract ABIs
- Must calculate gas manually
- No safety checks before signing
- Transaction risks invisible until exploration
- No limits on automation

**Our Solution:**
A safety-first AI agent that:
1. Understands natural language
2. Validates operations automatically
3. Simulates before execution
4. Requires user approval (non-custodial)
5. Executes on-chain transparently

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        CLAWOPS AI                           │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐    ┌──────────────┐   ┌──────────────┐  │
│  │  FRONTEND    │    │   AI AGENT   │   │   SAFETY     │  │
│  │              │───▶│   (Claude)   │──▶│   ENGINE     │  │
│  │ • Chat UI    │    │              │   │              │  │
│  │ • Wallet Con │    │ • Intent     │   │ • Validation │  │
│  │ • Tx Confirm │    │   Parsing    │   │ • Limits     │  │
│  │              │    │ • Tool Use   │   │ • Risk Score │  │
│  └──────────────┘    └──────────────┘   └──────────────┘  │
│         ▲                   ▲                   │            │
│         │                   │                   │            │
│         └───────────────────┴───────────────────┘            │
│                     ORCHESTRATION                           │
│                                                             │
└─────────────────────────────────────────────────────────────┘
         │                   │                   │
         │                   │                   │
         ▼                   ▼                   ▼
    ┌─────────┐      ┌──────────────┐   ┌────────────────┐
    │  User   │      │  TxSimulator │   │   AgentExecutor│
    │  Wallet │      │  (eth_call)  │   │   (Smart Ctr)  │
    │(MetaMask)      │              │   │                │
    └─────────┘      └──────────────┘   └────────────────┘
         │                   │                   │
         └───────────────────┴───────────────────┘
                        │
                        ▼
                 ┌────────────────┐
                 │  BNB CHAIN     │
                 │  (On-Chain)    │
                 └────────────────┘
```

---

## ✨ Key Features

### 1. **Natural Language Command Execution**
```
"Send 0.01 BNB to 0x742d35Cc6634C0532925a3b844Bc9e7595f2bD18"
                    ↓
         [AI Parses Intent]
                    ↓
           TRANSFER_NATIVE action
                    ↓
          [Safety & Simulation]
                    ↓
        [User confirms in MetaMask]
                    ↓
         [Executed on BNB Chain]
```

### 2. **Multi-Layer Safety**
- ✅ Address validation (zero address check)
- ✅ Amount limits (0.5 BNB/tx, 1.0 BNB/day)
- ✅ Gas limit enforcement (500k)
- ✅ Risk detection (unlimited approvals, blocklist)
- ✅ Pre-execution simulation (eth_call preview)

### 3. **Transparent Operations**
- ✅ Show AI's interpretation of command
- ✅ Display all safety checks
- ✅ Preview gas costs & risks
- ✅ Link to BSCScan for verification
- ✅ On-chain event logging

### 4. **Non-Custodial & Secure**
- ✅ No private keys stored
- ✅ User wallet holds all funds
- ✅ User must sign every transaction
- ✅ Smart contract uses OpenZeppelin battle-tested libraries
- ✅ No unlimited approvals

---

## 📊 Supported Operations

| Operation | Command | Status |
|-----------|---------|--------|
| **Transfer BNB** | "Send 0.01 BNB to 0x..." | ✅ Live |
| **Token Approval** | "Approve USDT for 0x..." | ✅ Live |
| **Daily Limits** | Auto-enforced 1.0 BNB/day | ✅ Live |
| **Safety Checks** | All operations validated | ✅ Live |
| **Gas Simulation** | Preview before execution | ✅ Live |

**Future Extensions (MVP+):**
- 🟡 Trading Bot: "Swap 0.1 BNB for USDT if price >= $600"
- 🟡 Treasury Manager: "Stake 1.0 BNB to Lido, auto-harvest weekly"
- 🟡 Security Assistant: "Alert if balance drops > 10%"

---

## 🛠️ Tech Stack

```
Frontend          AI & Logic        Smart Contracts    Blockchain
─────────────     ──────────────    ──────────────     ──────────
Next.js 15        Claude API        Solidity 0.8.24    BNB Chain
wagmi v2          tool_use          OpenZeppelin       Testnet
RainbowKit v2     viem              Hardhat            (chainId 97)
Tailwind CSS      eth_call
```

**All 17 contract tests passing ✅**

---

## 🎨 User Experience

### Desktop View:
```
┌────────────────────────────────────────────────────┐
│ 🔥 ClawOps AI v1.0  ⬤ AUTONOMOUS ON-CHAIN AGENT   │
├────────────────────────────────────────────────────┤
│ ┌──────────────┐ ┌──────────────────────────────┐ │
│ │ QUICK        │ │  You: "Hello"                │ │
│ │ ACTIONS      │ │                              │ │
│ │              │ │  ClawOps AI: Hey there! I'm │ │
│ │ ⚡ Transfer  │ │  ClawOps AI, your autonomous│ │
│ │ BNB          │ │  on-chain agent...          │ │
│ │              │ │                              │ │
│ │ ✓ Approve    │ │  You: Send 0.01 BNB to     │ │
│ │ Token        │ │  0x742d...                   │ │
│ │              │ │                              │ │
│ │ WALLET       │ │  ┌────────────────────────┐ │ │
│ │ Addr: 0x..   │ │  │ TRANSFER_NATIVE        │ │ │
│ │ Bal: -- BNB  │ │  │ To: 0x742d...          │ │ │
│ │              │ │  │ Amount: 0.01 BNB       │ │ │
│ │ SAFETY       │ │  │                        │ │ │
│ │ LIMITS       │ │  │ ✓ Address valid        │ │ │
│ │ Per TX: 0.5  │ │  │ ✓ Amount OK            │ │ │
│ │ Daily: 1.0   │ │  │ ✓ Risk: SECURE 🟢      │ │ │
│ │              │ │  │ ✓ Sim: Success         │ │ │
│ │              │ │  │                        │ │ │
│ │              │ │  │ [EXECUTE] [CANCEL]     │ │ │
│ │              │ │  └────────────────────────┘ │ │
│ └──────────────┘ └──────────────────────────────┘ │
├────────────────────────────────────────────────────┤
│ > AI-POWERED INTENT PARSING // SECURITY ENGINE ON │
└────────────────────────────────────────────────────┘
```

---

## 🔐 Security Highlights

### Smart Contract Security:
- ✅ OpenZeppelin AccessControl (role-based)
- ✅ OpenZeppelin Pausable (emergency stop)
- ✅ OpenZeppelin ReentrancyGuard (reentrancy protection)
- ✅ Daily spending limits enforced
- ✅ Gas limit checks
- ✅ 17/17 tests passing

### Frontend Security:
- ✅ No private key storage
- ✅ Non-custodial (user controls funds)
- ✅ User must sign each transaction
- ✅ API key protected in .env.local
- ✅ Input validation on all endpoints

### Operational Security:
- ✅ Pre-execution simulation
- ✅ Risk scoring (SECURE/CAUTION/DANGER)
- ✅ Address blocklist support
- ✅ Transparent operations (user sees all checks)

---

## 📈 Demo Flow (< 2 minutes)

**Slide 1:** Show ClawOps AI interface
- Header with connect button
- Sidebar with quick actions
- Chat area for commands

**Slide 2:** Test greeting
- Type: "hello"
- Show: Claude AI friendly response

**Slide 3:** Execute transfer
- Type: "Send 0.01 BNB to 0x742d..."
- Show: AI interpretation + safety checks
- Click: Execute button
- Show: MetaMask signature
- Show: Tx hash on explorer

**Slide 4:** Code walkthrough (optional)
- Show: Intent parser → Claude tool_use
- Show: Safety engine checks
- Show: Smart contract execution

---

## 🎯 Why This Wins the Track

### ✅ "AI agents that don't just write code but execute on-chain"
- **We Do:** Claude AI executes actual blockchain transactions
- **Not Just:** Text responses or code explanations

### ✅ "On-chain ops automation"
- **We Do:** Automate validation, limits, simulation, execution
- **With:** Natural language interface

### ✅ "Security assistants"
- **We Do:** Multi-layer safety before execution
- **Prevention:** Address validation, amount limits, risk detection

### ✅ "Production Ready"
- **Scalable:** Smart contract follows best practices
- **Tested:** 17/17 contract tests passing
- **Documented:** Complete deployment & usage guides
- **Secure:** Non-custodial, user-controlled

### ✅ "Extensible"
- **Add Tools:** Can extend for swaps, staking, lending
- **Add Policies:** Custom safety rules
- **Add Agents:** Multi-agent orchestration

---

## 📦 Deliverables

✅ **Smart Contracts**
- AgentExecutor.sol (main contract)
- DummyStaking.sol (bonus feature)
- All tests passing
- Deploy script ready

✅ **Frontend**
- Next.js 15 web app
- Cyberpunk UI (neon theme)
- Wallet connection (RainbowKit)
- Chat interface (real-time)

✅ **Backend AI**
- Claude API integration
- Intent parser (tool_use)
- Safety engine
- Simulator (eth_call)

✅ **Documentation**
- README.md (full guide)
- DEPLOYMENT.md (deployment checklist)
- QUICK_START.md (30-sec setup)
- TRACK_IMPLEMENTATION.md (this mapping)

✅ **Tested & Running**
- Dev server: http://localhost:3000
- All 17 contract tests passing
- E2E flow working (greeting → transfer → confirmation)

---

## 🚀 Deployment Path

### **Testnet (BSC Testnet):**
```bash
# 1. Deploy contract
cd packages/contracts
npx hardhat run scripts/deploy.ts --network bscTestnet

# 2. Update .env.local with contract address
export NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS=0x...

# 3. Test on frontend
cd apps/web && npm run dev
```

### **Production:**
```bash
# 1. Deploy to mainnet
npx hardhat run scripts/deploy.ts --network bscMainnet

# 2. Deploy frontend to Vercel
vercel --prod

# 3. Monitor via dashboard
```

---

## 📞 Contact & Links

- **DoraHacks Hackathon:** https://dorahacks.io
- **GitHub:** [Project Repository]
- **Demo:** http://localhost:3000 (local)
- **Track:** Agent Track - BNB Chain

---

## ✨ Bottom Line

**ClawOps AI proves that AI agents can be more than chatbots—they can safely and securely execute blockchain operations at scale, with user control and complete transparency.**

This is the future of AI + blockchain interaction.

**🏆 Ready for DoraHacks!**
