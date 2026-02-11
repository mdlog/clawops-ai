# ClawOps AI

Autonomous AI Agent for Safe On‑Chain Operations (BNB Chain)

---

## 1. Executive Summary

**ClawOps AI** adalah sistem **AI Agent on‑chain** yang memungkinkan user mengeksekusi aksi blockchain (transfer, approve, stake, dll) menggunakan **natural language**, dengan lapisan **safety, simulation, dan policy enforcement**.

Fokus utama proyek ini:
- AI **bertindak**, bukan sekadar menjawab
- Aksi **terbukti on‑chain**
- Aman, transparan, dan dapat diaudit

Target hackathon:
- **Track:** Agent
- **Chain:** BNB Chain / opBNB (testnet)
- **Scope:** MVP siap demo < 2 menit

---

## 2. High-Level Architecture

```
┌────────────┐      ┌──────────────┐      ┌────────────────┐
│   Frontend │ ───▶ │  AI Agent     │ ───▶ │ Safety Engine  │
│  (Web UI)  │      │  Orchestrator │      │ & Simulation  │
└─────┬──────┘      └──────┬───────┘      └──────┬─────────┘
      │                     │                      │
      │                     ▼                      ▼
      │               ┌──────────┐        ┌────────────────┐
      │               │ Tx Plan  │        │ Smart Contract │
      │               │ Generator│        │ AgentExecutor  │
      │               └────┬─────┘        └────────┬───────┘
      │                    │                       │
      ▼                    ▼                       ▼
┌────────────┐      ┌──────────────┐      ┌────────────────┐
│ User Wallet│ ◀─── │ Tx Approval  │ ◀─── │ BNB Chain      │
│ (EOA)      │      │ & Signing    │      │ (On‑chain)    │
└────────────┘      └──────────────┘      └────────────────┘
```

---

## 3. Component Breakdown

### 3.1 Frontend (User Interface)

**Responsibilities:**
- Wallet connection
- Natural language input
- Display AI explanation & risk
- Tx confirmation
- Show tx hash & explorer link

**Key Screens:**
1. Connect Wallet
2. Command Input
3. AI Action Summary
4. Confirm Execution
5. Result / Explorer

**Tech Stack:**
- Next.js / Vite
- wagmi + viem
- Tailwind CSS

---

### 3.2 AI Agent Orchestrator (Core Logic)

**Role:** Otak utama ClawOps

**Steps:**
1. Intent Parsing
2. Action Classification
3. Parameter Extraction
4. Tool Selection
5. Tx Plan Creation

**Example Intent → Plan**
```
"Send 0.01 BNB to 0xABC"
→ Action: TRANSFER_NATIVE
→ Amount: 0.01 BNB
→ Target: 0xABC
```

**Implementation:**
- OpenAI / Claude function calling
- Deterministic JSON output

---

### 3.3 Safety Engine & Policy Layer

**Why critical:** juri OpenClaw sangat menilai *safe execution*

**Checks:**
- Address validation
- Amount limits (daily cap)
- Allowlist / blocklist
- Reentrancy patterns (basic)
- Dangerous method detection

**AI must refuse if:**
- Amount > threshold
- Unknown contract
- Suspicious calldata

---

### 3.4 Transaction Simulation Layer

**Purpose:** preview before execution

**Functions:**
- Gas estimation
- Static call simulation
- Failure detection

**Output:**
- Estimated gas
- Expected state change
- Risk flag (low / medium / high)

---

### 3.5 Transaction Plan Generator

**Produces:**
```json
{
  "to": "0xContract",
  "value": "0.01",
  "data": "0x",
  "gasLimit": 21000
}
```

This plan is:
- Human readable
- Wallet signable
- Contract executable

---

## 4. Smart Contract Architecture

### 4.1 AgentExecutor.sol

**Purpose:** Controlled execution layer

**Core Functions:**
- `execute(address to, uint256 value, bytes data)`
- `setDailyLimit(uint256 limit)`
- `pause()` / `unpause()`

**Security Controls:**
- Owner / Agent role
- Max gas limit
- Daily spending cap
- Emergency stop

---

### 4.2 Execution Flow (On‑Chain)

1. User signs tx
2. Tx calls `AgentExecutor.execute`
3. Contract validates policy
4. Low‑level call executed
5. Event emitted

**Event:**
```
event AgentExecuted(
  address indexed target,
  uint256 value,
  bytes data
);
```

---

## 5. On‑Chain Proof Requirements

For DoraHacks submission:
- Deployed contract address
- At least 1 successful tx
- Explorer link (BNB testnet)
- Screenshot + live demo

---

## 6. MVP Scope (Hackathon‑Safe)

### Must‑Have (DO NOT SKIP)
- Native BNB transfer
- AI explanation layer
- On‑chain execution
- Explorer proof

### Optional (Bonus)
- Token approve
- Dummy staking contract
- Multi‑step plan

---

## 7. Non‑Goals (Out of Scope)

- No custom ML training
- No cross‑chain
- No DAO governance
- No yield optimization

---

## 8. Risks & Mitigations

| Risk | Mitigation |
|----|----|
| AI hallucination | Strict JSON schema |
| Unsafe tx | Policy engine |
| Demo failure | Testnet pre‑funded wallet |
| Overcomplexity | Single use case |

---

## 9. Submission Checklist

- [ ] Public GitHub repo
- [ ] README with demo steps
- [ ] Deployed contract
- [ ] Tx hash proof
- [ ] 2‑minute demo video

---

## 10. Future Expansion (Post‑Hackathon)

- Multi‑agent coordination
- Plugin marketplace
- DeFi strategies
- DAO treasury ops

---

**ClawOps AI = AI that actually acts on‑chain.**

