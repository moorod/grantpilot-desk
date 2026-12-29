# GrantPilot Desk

An Open Agentic Website (Worldwide Agentic Web **MVP Profile 0.3**) for deterministically scoring live developer hackathons and open-source bounties, managing a browser-local sprint shortlist, sealing tamper-evident WebCrypto SHA-256 commitment receipts, and checking external agentic websites via **Agent Customs**.

## Highlights

- **Zero-Key Deterministic Workbench:** Works immediately in any modern browser without an API key. All ROI scoring, effort totals, and shortlist persistence run client-side.
- **2-Agent Neuro SAN Network (`grantpilot_desk`):**
  - `grantpilot_coordinator` (front agent): reads desk state, filters/scores opportunities, manages shortlist items, delegates sealing to `commitment_auditor`, and calls `Agent Customs` (`https://montbaga.github.io/agent-customs/agent_customs`) after visitor consent.
  - `commitment_auditor` (isolated specialist): handles the irreversible `lock_submission_plan` action behind a version-guarded read check and a visitor confirmation dialog.
- **Open Action Bridge (`callerOrigins: ["*"]`):** Any other Open Agentic Website can call `get_desk_state` and `filter_opportunities` without accessing the visitor's private shortlist or local receipts.
- **Zero Backend / Zero Host LLM Cost:** Static HTML/CSS/JS/JSON bundle with BYOK / Mozilla Otari support.

## Local Run & Verification

```bash
# 1. Build & validate HOCON, manifest, bridge, and .well-known discovery files
node ../upstream/skills/agentify-website/scripts/build_network.mjs grantpilot_desk.hocon --manifest agent-manifest.json --check

# 2. Run Node 22 automated tests
node --test "tests/*.test.mjs"

# 3. Serve locally with required CORS headers
node ../upstream/skills/agentify-website/scripts/serve_site.mjs . --port 8080
```

## License

MIT
