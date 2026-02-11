# ClawOps AI - Deployment Guide

## Pre-Deployment Checklist

### 1. Smart Contracts

- [ ] Review `AgentExecutor.sol` for security
- [ ] Run all tests: `cd packages/contracts && npm test`
- [ ] All 17 tests passing
- [ ] Deploy to BSC Testnet
  ```bash
  cd packages/contracts
  npx hardhat run scripts/deploy.ts --network bscTestnet
  ```
- [ ] Note the AgentExecutor address
- [ ] Verify on BSCScan (optional)

### 2. Environment Configuration

- [ ] Copy `.env.example` to `.env.local` (already done in `apps/web/`)
- [ ] Set `ANTHROPIC_API_KEY`:
  ```bash
  # Generate from https://console.anthropic.com/account/keys
  export ANTHROPIC_API_KEY=sk-ant-api03-...
  ```
- [ ] Set `NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS`:
  ```bash
  # From contract deployment step
  export NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS=0x...
  ```
- [ ] Set `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` (optional for dev, required for production):
  ```bash
  # Get from https://cloud.walletconnect.com/
  export NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id
  ```

### 3. Frontend Preparation

- [ ] Test locally: `npm run dev` in `apps/web/`
- [ ] Connect wallet and verify
- [ ] Test greeting: Type "hello" → Claude AI responds
- [ ] Test transfer flow: "Send 0.01 BNB to 0x..."
- [ ] Verify all 3 sections visible:
  - [ ] Header with Connect Button
  - [ ] Sidebar with Quick Actions
  - [ ] Chat interface

### 4. Build & Testing

```bash
# Build frontend
cd apps/web
npm run build

# Check for errors
npm run lint
```

- [ ] Build completes without errors
- [ ] No TypeScript errors
- [ ] ESLint passes

## Testnet Deployment (BSC Testnet - chainId 97)

### 1. Deploy Smart Contracts

```bash
cd packages/contracts

# Set your deployer private key with tBNB
export DEPLOYER_PRIVATE_KEY=your_private_key_here

# Deploy
npx hardhat run scripts/deploy.ts --network bscTestnet

# Output will show:
# ✅ AgentExecutor deployed at: 0x...
# ✅ DummyStaking deployed at: 0x...
# ✅ Executor funded with 0.1 tBNB
```

### 2. Update Frontend Config

Update `apps/web/.env.local`:

```env
ANTHROPIC_API_KEY=sk-ant-api03-...
NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS=0x... # From deployment above
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=demo_project_id
NEXT_PUBLIC_BSC_TESTNET_RPC=https://data-seed-prebsc-1-s1.bnbchain.org:8545
```

### 3. Start Dev Server

```bash
cd apps/web
npm run dev

# Open http://localhost:3000
```

### 4. Manual Testing Checklist

1. **Wallet Connection**
   - [ ] Click "CONNECT WALLET"
   - [ ] MetaMask modal appears
   - [ ] Connected wallet shows in button
   - [ ] Balance displays

2. **Conversation**
   - [ ] Type "hello" → Claude responds with welcome
   - [ ] Type "help" → Shows available commands
   - [ ] Type "what can you do?" → Claude explains

3. **Transfer Flow**
   - [ ] Get recipient address from faucet or another wallet
   - [ ] Type: "Send 0.01 BNB to 0x..."
   - [ ] Claude AI parses intent → Shows action summary
   - [ ] Click "EXECUTE" button
   - [ ] Review transaction plan
   - [ ] Click "CONFIRM & SIGN"
   - [ ] MetaMask modal appears
   - [ ] Sign transaction
   - [ ] Wait for confirmation
   - [ ] Tx hash appears with link to BSCScan

4. **Error Handling**
   - [ ] Try invalid address → Error message
   - [ ] Try amount > 0.5 BNB → Refused by safety engine
   - [ ] Try unknown command → Claude declines politely

## Production Deployment

### Prerequisites

- [ ] Domain name (e.g., clawops.com)
- [ ] SSL certificate
- [ ] Production Anthropic API key
- [ ] Production WalletConnect project ID
- [ ] Mainnet RPC endpoint (recommended: Infura, Alchemy, or node provider)
- [ ] Mainnet AgentExecutor contract deployed
- [ ] Sufficient BNB in contract for operations

### Deployment Steps

1. **Deploy to Vercel/Netlify**

   ```bash
   # Option A: Vercel
   npm install -g vercel
   cd apps/web
   vercel --prod

   # Option B: Netlify
   netlify deploy --prod
   ```

2. **Set Production Environment**

   ```env
   ANTHROPIC_API_KEY=sk-ant-api03-...  # Production key
   NEXT_PUBLIC_AGENT_EXECUTOR_ADDRESS=0x...  # Mainnet address
   NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_mainnet_id
   NEXT_PUBLIC_BSC_TESTNET_RPC=https://bsc-dataseed.bnbchain.org:443
   ```

3. **Verify DNS & SSL**

   - [ ] DNS points to deployment
   - [ ] SSL certificate valid
   - [ ] HTTPS working

4. **Post-Deployment Testing**

   - [ ] Connect to mainnet wallet
   - [ ] Test with 0.001 BNB first
   - [ ] Monitor transaction execution
   - [ ] Check Claude API usage in console
   - [ ] Monitor contract for any issues

## Monitoring & Maintenance

### Health Checks

- [ ] Claude API connectivity: Test `/api/agent` endpoint
- [ ] Smart contract status: Check on BSCScan
- [ ] Frontend uptime: Set up monitoring (e.g., UptimeRobot)

### Logs to Monitor

```bash
# Frontend logs
tail -f apps/web/logs/access.log

# Claude API errors
grep "Error\|Failed" apps/web/logs/api.log

# Contract events
# Monitor AgentExecutor events on BSCScan
```

### Scaling Considerations

- **Rate Limiting**: Add on API routes if needed
- **API Keys**: Rotate regularly
- **Contract**: Consider multi-sig for admin functions
- **RPC**: Use load-balanced RPC endpoints

## Security Review Before Mainnet

- [ ] Smart contract audited (optional but recommended)
- [ ] API keys stored in secure vault (not hardcoded)
- [ ] CORS configured correctly
- [ ] Rate limiting enabled
- [ ] Input validation on all endpoints
- [ ] Environment variables not logged
- [ ] No sensitive data in frontend bundles

## Rollback Plan

If issues occur:

1. **Frontend Rollback**
   ```bash
   vercel rollback  # Vercel
   # or
   git revert <commit>
   netlify deploy --prod  # Netlify
   ```

2. **Smart Contract Rollback**
   - Call `pause()` on AgentExecutor to stop operations
   - Deploy new version if needed

3. **Emergency Contact**
   - DoraHacks support: support@dorahacks.com
   - Community Discord: [link]

## Maintenance Windows

- **Weekly**: Check logs and errors
- **Monthly**: Review API usage and costs
- **Quarterly**: Security audit and dependency updates
- **Annual**: Full security review before renewing

## Support

For deployment issues:
- Check [README.md](./README.md)
- Review smart contract tests
- Check BSCScan for contract status
- Monitor Claude API dashboard for rate limits/errors

---

**Last Updated**: 2026-02-09
**Status**: Ready for Testnet Deployment
