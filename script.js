// GrantPilot Desk — deterministic client-side opportunity scoring, sprint shortlist,
// and WebCrypto SHA-256 commitment receipts. Page buttons and agent actions call the
// exact same methods on App.page.

const STORAGE_KEY = "grantpilot_desk_state_v1";

export const OPPORTUNITIES = [
  {
    id: "open-agentic-web-2027",
    title: "Open Agentic Web Challenge",
    platform: "Devpost",
    category: "ai-agent",
    prizeUsd: 13000,
    topPrizeUsd: 5000,
    deadline: "2027-01-11",
    estimatedHours: 24,
    eligibility: "Global (age of majority; standard OFAC exclusions)",
    soloFriendly: true,
    url: "https://cognizant-agenticweb.devpost.com/",
    summary: "Build a publicly accessible, browser-native Open Agentic Website conforming to MVP Profile 0.3 with manifest, actions, and peer linking."
  },
  {
    id: "superteam-ai-in-action",
    title: "AI in Action: Share Your Workflows, Strategies & Setups",
    platform: "Superteam Earn",
    category: "web3-research",
    prizeUsd: 750,
    topPrizeUsd: 250,
    deadline: "2026-12-31",
    estimatedHours: 6,
    eligibility: "Open English submission; 3 winners x 250 USDG",
    soloFriendly: true,
    url: "https://earn.superteam.fun/listing/ai-in-action-share-your-workflows-strategies-and-setups",
    summary: "Publish a practical, replicable English playbook or workflow setup demonstrating real AI productivity and tag @SuperteamUKR."
  },
  {
    id: "twilio-voice-ai-2027",
    title: "Twilio Voice AI Hackathon",
    platform: "Devpost",
    category: "ai-agent",
    prizeUsd: 30000,
    topPrizeUsd: 10000,
    deadline: "2027-01-25",
    estimatedHours: 36,
    eligibility: "Global (excludes Brazil, Quebec, Russia, OFAC regions)",
    soloFriendly: true,
    url: "https://devpost.com/",
    summary: "Build real-time interactive voice AI agents using Twilio Conversation Relay or Media Streams."
  },
  {
    id: "nebius-ai-builder-2027",
    title: "Nebius AI Builder Hackathon",
    platform: "Devpost",
    category: "ai-agent",
    prizeUsd: 50000,
    topPrizeUsd: 20000,
    deadline: "2027-03-11",
    estimatedHours: 48,
    eligibility: "Global (standard OFAC / local compliance exclusions)",
    soloFriendly: true,
    url: "https://devpost.com/",
    summary: "Build an AI application or agent running on Nebius AI Cloud or Token Factory with NVIDIA open models."
  },
  {
    id: "algora-os-micro-bounties",
    title: "Algora Open-Source Issue Bounties (Mid-Tier Track)",
    platform: "Algora / GitHub",
    category: "open-source",
    prizeUsd: 1500,
    topPrizeUsd: 500,
    deadline: "2027-03-31",
    estimatedHours: 10,
    eligibility: "Global developers with GitHub + Stripe Connect",
    soloFriendly: true,
    url: "https://algora.io/bounties",
    summary: "Resolve scoped GitHub issues tagged with USD bounties; paid directly upon PR merge."
  },
  {
    id: "kaggle-santa-2026",
    title: "Santa 2026 - The Elf Calculator",
    platform: "Kaggle",
    category: "algorithms",
    prizeUsd: 50000,
    topPrizeUsd: 12000,
    deadline: "2027-01-21",
    estimatedHours: 60,
    eligibility: "Global Kaggle competitors",
    soloFriendly: true,
    url: "https://www.kaggle.com/competitions",
    summary: "Write short, efficient arithmetic programs to construct target numbers from minimal starting values."
  },
  {
    id: "kaggle-name-that-llm",
    title: "Name That LLM",
    platform: "Kaggle",
    category: "algorithms",
    prizeUsd: 50000,
    topPrizeUsd: 5000,
    deadline: "2027-01-06",
    estimatedHours: 30,
    eligibility: "Global Kaggle competitors (10 prizes x 5,000 USD)",
    soloFriendly: true,
    url: "https://www.kaggle.com/competitions",
    summary: "Build text classifiers identifying which of 18 frontier LLMs generated a given passage."
  }
];

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Fallback deterministic FNV-1a hex for environments without WebCrypto subtle
  let h = 2166136261;
  for (let i = 0; i < bytes.length; i += 1) {
    h ^= bytes[i];
    h = Math.imul(h, 16777619);
  }
  return `fallback-${(h >>> 0).toString(16).padStart(8, "0")}`;
}

export class App {
  static today() {
    return new Date().toISOString().slice(0, 10);
  }

  static scoreOpportunity(opp, referenceDate = App.today()) {
    const todayMs = Date.parse(`${referenceDate}T00:00:00Z`);
    const deadlineMs = Date.parse(`${opp.deadline}T23:59:59Z`);
    const daysLeft = Math.max(0, Math.ceil((deadlineMs - todayMs) / 86400000));
    const dollarsPerHour = Math.round(opp.topPrizeUsd / Math.max(1, opp.estimatedHours));
    const urgencyBonus = daysLeft >= 3 && daysLeft <= 21 ? 15 : daysLeft > 21 ? 8 : 3;
    const soloBonus = opp.soloFriendly ? 10 : 0;
    const roiScore = Math.min(100, Math.round(Math.log10(dollarsPerHour + 10) * 28 + urgencyBonus + soloBonus));
    return {
      ...opp,
      daysLeft,
      dollarsPerHour,
      roiScore
    };
  }

  static catalog(referenceDate = App.today()) {
    return OPPORTUNITIES.map((o) => App.scoreOpportunity(o, referenceDate))
      .sort((a, b) => b.roiScore - a.roiScore);
  }

  static factsIn(doc) {
    if (!doc) {
      return [];
    }
    const items = doc.querySelectorAll("#site-facts li");
    return Array.from(items).map((li) => li.textContent.trim());
  }

  constructor() {
    this.shortlistIds = [];
    this.shortlistVersion = 1;
    this.receipts = [];
    this.filters = {
      category: "all",
      minPrizeUsd: 0,
      maxHours: 120,
      query: ""
    };
    this.loadState();
  }

  loadState() {
    if (typeof localStorage === "undefined") {
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.shortlistIds)) {
        const validIds = new Set(OPPORTUNITIES.map((o) => o.id));
        this.shortlistIds = parsed.shortlistIds.filter((id) => validIds.has(id));
      }
      if (Number.isInteger(parsed.shortlistVersion) && parsed.shortlistVersion >= 1) {
        this.shortlistVersion = parsed.shortlistVersion;
      }
      if (Array.isArray(parsed.receipts)) {
        this.receipts = parsed.receipts;
      }
    } catch {
      // Ignore corrupt local storage
    }
  }

  saveState() {
    if (typeof localStorage === "undefined") {
      return;
    }
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          shortlistIds: this.shortlistIds,
          shortlistVersion: this.shortlistVersion,
          receipts: this.receipts
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  getDeskState() {
    const scored = App.catalog();
    const shortlist = this.shortlistIds
      .map((id) => scored.find((o) => o.id === id))
      .filter(Boolean);
    const totalHours = shortlist.reduce((sum, item) => sum + item.estimatedHours, 0);
    const totalTopPrizeUsd = shortlist.reduce((sum, item) => sum + item.topPrizeUsd, 0);
    return {
      today: App.today(),
      shortlistVersion: this.shortlistVersion,
      opportunities: scored,
      shortlist,
      shortlistSummary: {
        count: shortlist.length,
        totalEstimatedHours: totalHours,
        combinedTopPrizeUsd: totalTopPrizeUsd
      },
      sealedReceipts: this.receipts,
      partnerLinks: [
        {
          name: "Agent Customs",
          url: "https://montbaga.github.io/agent-customs/",
          networkUrl: "https://montbaga.github.io/agent-customs/agent_customs"
        }
      ],
      pageFacts: typeof document !== "undefined" ? App.factsIn(document) : []
    };
  }

  filterOpportunities({ category = "all", minPrizeUsd = 0, maxHours = 500, query = "" } = {}) {
    const cleanCat = String(category || "all").toLowerCase();
    const minP = Number.isFinite(Number(minPrizeUsd)) ? Number(minPrizeUsd) : 0;
    const maxH = Number.isFinite(Number(maxHours)) ? Number(maxHours) : 500;
    const q = String(query || "").trim().toLowerCase();

    const matches = App.catalog().filter((item) => {
      if (cleanCat !== "all" && item.category !== cleanCat) return false;
      if (item.prizeUsd < minP) return false;
      if (item.estimatedHours > maxH) return false;
      if (q) {
        const hay = `${item.title} ${item.platform} ${item.summary} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    this.filters = { category: cleanCat, minPrizeUsd: minP, maxHours: maxH, query: q };
    this.render();
    return {
      ok: true,
      count: matches.length,
      filters: this.filters,
      matches
    };
  }

  addToShortlist({ opportunityId } = {}) {
    const opp = OPPORTUNITIES.find((o) => o.id === opportunityId);
    if (!opp) {
      return { ok: false, reason: `Unknown opportunityId "${opportunityId}". Read get_desk_state for valid IDs.` };
    }
    if (this.shortlistIds.includes(opportunityId)) {
      return {
        ok: true,
        alreadyShortlisted: true,
        opportunityId,
        shortlistVersion: this.shortlistVersion,
        count: this.shortlistIds.length
      };
    }
    this.shortlistIds.push(opportunityId);
    this.shortlistVersion += 1;
    this.saveState();
    this.render();
    return {
      ok: true,
      opportunityId,
      title: opp.title,
      shortlistVersion: this.shortlistVersion,
      count: this.shortlistIds.length
    };
  }

  removeFromShortlist({ opportunityId } = {}) {
    const idx = this.shortlistIds.indexOf(opportunityId);
    if (idx === -1) {
      return { ok: false, reason: `Opportunity "${opportunityId}" is not in the shortlist.` };
    }
    this.shortlistIds.splice(idx, 1);
    this.shortlistVersion += 1;
    this.saveState();
    this.render();
    return {
      ok: true,
      removed: opportunityId,
      shortlistVersion: this.shortlistVersion,
      count: this.shortlistIds.length
    };
  }

  checkCommitment({ builderName, weeklyHours, expectedVersion } = {}) {
    const name = String(builderName || "").trim();
    const hours = Number(weeklyHours);
    if (!name || name.length < 2) {
      return { ok: false, reason: "Provide a builderName with at least 2 characters." };
    }
    if (!Number.isFinite(hours) || hours < 2 || hours > 80) {
      return { ok: false, reason: "weeklyHours must be a number between 2 and 80." };
    }
    if (this.shortlistIds.length === 0) {
      return { ok: false, reason: "Your sprint shortlist is empty. Add at least one opportunity first." };
    }
    if (expectedVersion !== undefined && Number(expectedVersion) !== this.shortlistVersion) {
      return {
        ok: false,
        reason: `Shortlist changed since you checked (expected version ${expectedVersion}, current version ${this.shortlistVersion}). Read get_desk_state and confirm the updated list.`
      };
    }
    const scored = App.catalog();
    const items = this.shortlistIds.map((id) => scored.find((o) => o.id === id)).filter(Boolean);
    const totalHours = items.reduce((sum, i) => sum + i.estimatedHours, 0);
    const weeksNeeded = Number((totalHours / hours).toFixed(1));
    const combinedTopPrizeUsd = items.reduce((sum, i) => sum + i.topPrizeUsd, 0);
    return {
      ok: true,
      builderName: name,
      weeklyHours: hours,
      shortlistVersion: this.shortlistVersion,
      itemTitles: items.map((i) => i.title),
      totalHours,
      weeksNeeded,
      combinedTopPrizeUsd
    };
  }

  async lockSubmissionPlan({ builderName, weeklyHours, expectedVersion } = {}) {
    const check = this.checkCommitment({ builderName, weeklyHours, expectedVersion });
    if (!check.ok) {
      return check;
    }
    const createdAt = new Date().toISOString();
    const receiptId = `GP-${Date.now().toString(36).toUpperCase()}`;
    const payload = {
      receiptId,
      createdAt,
      builderName: check.builderName,
      weeklyHours: check.weeklyHours,
      shortlistVersion: check.shortlistVersion,
      items: check.itemTitles,
      totalHours: check.totalHours,
      weeksNeeded: check.weeksNeeded,
      combinedTopPrizeUsd: check.combinedTopPrizeUsd
    };
    const sha256 = await sha256Hex(JSON.stringify(payload));
    const receipt = { ...payload, sha256 };
    this.receipts.unshift(receipt);
    this.saveState();
    this.render();
    return {
      ok: true,
      receipt
    };
  }

  render() {
    if (typeof document === "undefined") {
      return;
    }
    const oppList = document.getElementById("opportunity-list");
    const shortListEl = document.getElementById("shortlist-items");
    const receiptsEl = document.getElementById("receipts-list");
    if (!oppList || !shortListEl || !receiptsEl) {
      return;
    }

    const state = this.getDeskState();
    const matches = state.opportunities.filter((item) => {
      if (this.filters.category !== "all" && item.category !== this.filters.category) return false;
      if (item.prizeUsd < this.filters.minPrizeUsd) return false;
      if (item.estimatedHours > this.filters.maxHours) return false;
      if (this.filters.query) {
        const hay = `${item.title} ${item.platform} ${item.summary} ${item.category}`.toLowerCase();
        if (!hay.includes(this.filters.query)) return false;
      }
      return true;
    });

    const statCatalog = document.getElementById("stat-catalog");
    const statShortlist = document.getElementById("stat-shortlist");
    const statVersion = document.getElementById("stat-version");
    const badgeHours = document.getElementById("shortlist-hours-badge");
    if (statCatalog) statCatalog.textContent = String(state.opportunities.length);
    if (statShortlist) statShortlist.textContent = String(state.shortlist.length);
    if (statVersion) statVersion.textContent = `v${this.shortlistVersion}`;
    if (badgeHours) badgeHours.textContent = `${state.shortlistSummary.totalEstimatedHours} hrs`;

    oppList.innerHTML = "";
    if (matches.length === 0) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No opportunities match your current filter.";
      oppList.append(empty);
    } else {
      for (const item of matches) {
        const card = document.createElement("article");
        card.className = "opp-card";
        const inList = this.shortlistIds.includes(item.id);
        card.innerHTML = `
          <div class="opp-top">
            <div class="opp-title">${item.title}</div>
            <span class="opp-score">ROI ${item.roiScore}/100</span>
          </div>
          <div class="opp-meta">
            <span><strong>Platform:</strong> ${item.platform}</span>
            <span><strong>Pool:</strong> $${item.prizeUsd.toLocaleString()} (Top $${item.topPrizeUsd.toLocaleString()})</span>
            <span><strong>Deadline:</strong> ${item.deadline} (${item.daysLeft}d left)</span>
            <span><strong>Effort:</strong> ~${item.estimatedHours}h ($${item.dollarsPerHour}/h top)</span>
          </div>
          <p class="opp-desc">${item.summary}</p>
          <div class="opp-actions">
            <a href="${item.url}" target="_blank" rel="noopener">Official Page ↗</a>
            <button type="button" class="btn ${inList ? "ghost" : "primary"}" data-opp-id="${item.id}" data-action="${inList ? "remove" : "add"}">
              ${inList ? "Remove from Shortlist" : "Add to Shortlist"}
            </button>
          </div>
        `;
        const btn = card.querySelector("button[data-opp-id]");
        btn.addEventListener("click", () => {
          if (inList) {
            this.removeFromShortlist({ opportunityId: item.id });
          } else {
            this.addToShortlist({ opportunityId: item.id });
          }
        });
        oppList.append(card);
      }
    }

    shortListEl.innerHTML = "";
    if (state.shortlist.length === 0) {
      const p = document.createElement("p");
      p.className = "muted";
      p.textContent = "No opportunities shortlisted yet. Add one from the board or ask the assistant.";
      shortListEl.append(p);
    } else {
      for (const item of state.shortlist) {
        const row = document.createElement("div");
        row.className = "short-item";
        row.innerHTML = `
          <div>
            <strong>${item.title}</strong>
            <div class="muted">${item.deadline} · ~${item.estimatedHours}h · Top $${item.topPrizeUsd.toLocaleString()}</div>
          </div>
          <button type="button" class="btn ghost" aria-label="Remove ${item.title}">Remove</button>
        `;
        row.querySelector("button").addEventListener("click", () => {
          this.removeFromShortlist({ opportunityId: item.id });
        });
        shortListEl.append(row);
      }
    }

    receiptsEl.innerHTML = "";
    for (const r of this.receipts) {
      const card = document.createElement("div");
      card.className = "receipt-card";
      card.innerHTML = `
        <div><strong>${r.receiptId}</strong> · ${r.builderName} (${r.weeklyHours}h/wk, ~${r.weeksNeeded} wks)</div>
        <div class="muted">Items: ${r.items.join(", ")}</div>
        <div class="receipt-hash">SHA-256: ${r.sha256}</div>
      `;
      receiptsEl.append(card);
    }
  }

  bindDom() {
    if (typeof document === "undefined") return;
    const filterForm = document.getElementById("filter-form");
    if (filterForm) {
      filterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        this.filterOpportunities({
          category: document.getElementById("filter-category")?.value || "all",
          minPrizeUsd: Number(document.getElementById("filter-min-prize")?.value || 0),
          maxHours: Number(document.getElementById("filter-max-hours")?.value || 120),
          query: document.getElementById("filter-query")?.value || ""
        });
      });
    }
    const commitForm = document.getElementById("commit-form");
    const feedback = document.getElementById("commit-feedback");
    if (commitForm) {
      commitForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const builderName = document.getElementById("builder-name")?.value || "";
        const weeklyHours = Number(document.getElementById("weekly-hours")?.value || 15);
        const result = await this.lockSubmissionPlan({
          builderName,
          weeklyHours,
          expectedVersion: this.shortlistVersion
        });
        if (feedback) {
          if (result.ok) {
            feedback.className = "feedback ok";
            feedback.textContent = `Sealed ${result.receipt.receiptId} (SHA-256 recorded locally).`;
          } else {
            feedback.className = "feedback err";
            feedback.textContent = result.reason;
          }
        }
      });
    }
    this.render();
  }
}

App.page = new App();
if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => App.page.bindDom());
  } else {
    App.page.bindDom();
  }
}
