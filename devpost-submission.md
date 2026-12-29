# Devpost Submission Copy — Open Agentic Web Challenge

## Project Name
**GrantPilot Desk**

## Tagline (Short Description)
Browser-native Open Agentic Website (MVP Profile 0.3) that deterministically scores live hackathons & bounties, seals SHA-256 sprint plans via an isolated auditor agent, and inspects peer agentic sites through Agent Customs.

## Inspiration
Solo builders and small teams waste hours sorting through outdated hackathon lists, miscalculating effort vs. prize ROI, and worrying whether third-party agentic websites are safe to connect to. We wanted a zero-backend, zero-key-required planning desk that also acts as a real interoperable node on the Open Agentic Web.

## What It Does
1. **Zero-Key Deterministic Opportunity Board:** Filters live developer hackathons and bounties (Devpost, Superteam Earn, Algora, Kaggle) by category, prize pool, and effort hours, computing deterministic ROI scores in client-side JavaScript—no LLM arithmetic hallucinations.
2. **2-Agent Browser-Native Network (`grantpilot_desk`):**
   - `grantpilot_coordinator` handles discovery, filtering, and sprint shortlist updates (`localStorage` persisted).
   - `commitment_auditor` isolates the irreversible `lock_submission_plan` action. Before sealing a commitment receipt, it enforces a `shortlistVersion` guard, opens a visitor confirmation dialog with exact totals, and computes a WebCrypto SHA-256 fingerprint locally.
3. **Real Cross-Origin Peer Interoperability:**
   - **Calls a live peer:** Connects to **Agent Customs** (`https://montbaga.github.io/agent-customs/agent_customs`) behind a `<140`-char consent card so visitors can inspect external agentic websites for safety before interacting.
   - **Callable by any peer:** Exposes `get_desk_state` and `filter_opportunities` via `bridge/bridge-actions.js` (`callerOrigins: ["*"]`) while keeping visitor shortlists and sealed receipts strictly local.

## Built With
HTML5, CSS3, Vanilla ES Modules, WebCrypto API (`SHA-256`), Neuro SAN Browser Runtime (Worldwide Agentic Web MVP Profile 0.3), HOCON, Node.js 22 (`node:test`).

## 90-Second Demo Video Script (For Recording)
1. **0:00–0:20**: Open the live URL. Show the Zero-Key board filtering AI Agent hackathons (`minPrizeUsd: 10000`, `maxHours: 40`). Highlight deterministic ROI scores.
2. **0:20–0:45**: Click "Add to Shortlist" on *Open Agentic Web Challenge*. Notice the header version updates (`v1 -> v2`). Enter a name and weekly hours, click "Seal Commitment Plan", and show the SHA-256 receipt persisting after page reload.
3. **0:45–1:15**: Scroll to the embedded Multi-Agent Assistant (optional BYOK / Mozilla Otari), show `agent-manifest.json` and `grantpilot_desk.network.json` live in the browser, and point out the 2-agent split (`grantpilot_coordinator` + `commitment_auditor`) and the live **Agent Customs** peer link.
4. **1:15–1:30**: Show `build_network.mjs --check` and `node --test` passing with 0 errors and 0 warnings.
