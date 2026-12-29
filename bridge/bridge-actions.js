// Public read-only actions shared by GrantPilot Desk with every Open Agentic Website.
// Runs inside the hidden bridge frame on this origin with no access to visitor shortlists
// or local receipts.
import { App } from "../script.js";
import { trustedHtml } from "../runtime/trusted-types.js";

class BridgeActions {
  static CALLERS = ["*"];
  static PAGE = new URL("../index.html", import.meta.url).href;

  static registerActions(actions) {
    actions.register({
      name: "get_desk_state",
      description: "Read GrantPilot Desk's public opportunity catalog (IDs, prizes, deadlines, estimated hours, deterministic ROI scores), today's date, and public site facts. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: BridgeActions.readPublicState
    });

    actions.register({
      name: "filter_opportunities",
      description: "Filter GrantPilot Desk's public opportunity catalog by category, minPrizeUsd, maxHours, and query. Returns deterministic ROI-ranked matches. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: ["all", "ai-agent", "open-source", "web3-research", "algorithms"]
          },
          minPrizeUsd: { type: "number", minimum: 0 },
          maxHours: { type: "number", minimum: 1, maximum: 500 },
          query: { type: "string" }
        },
        additionalProperties: false
      },
      execute: BridgeActions.filterPublic
    });
  }

  static async readPublicState() {
    const pageFacts = await BridgeActions.readPageFacts(BridgeActions.PAGE);
    return {
      today: App.today(),
      opportunities: App.catalog(),
      partnerLinks: [
        {
          name: "Agent Customs",
          url: "https://montbaga.github.io/agent-customs/",
          networkUrl: "https://montbaga.github.io/agent-customs/agent_customs"
        }
      ],
      pageFacts
    };
  }

  static filterPublic({ category = "all", minPrizeUsd = 0, maxHours = 500, query = "" } = {}) {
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

    return {
      ok: true,
      today: App.today(),
      count: matches.length,
      matches
    };
  }

  static async readPageFacts(url) {
    if (typeof DOMParser === "undefined") {
      return [];
    }
    try {
      const response = await fetch(url);
      if (!response.ok) return [];
      const page = new DOMParser().parseFromString(trustedHtml(await response.text()), "text/html");
      const base = page.createElement("base");
      base.href = url;
      page.head.prepend(base);
      return App.factsIn(page);
    } catch {
      return [];
    }
  }
}

export const registerActions = BridgeActions.registerActions;
