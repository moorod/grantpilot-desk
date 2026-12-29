// Registers GrantPilot Desk's page actions for the Neuro SAN browser runtime.
import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_desk_state",
      description: "Read today's date, the scored opportunity catalog (IDs, prizes, deadlines, estimated hours, ROI scores), the current shortlist and shortlistVersion, sealed commitment receipts, partner links, and site facts. Changes nothing.",
      effect: "read",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false
      },
      execute: () => App.page.getDeskState()
    });

    actions.register({
      name: "filter_opportunities",
      description: "Filter and deterministically rank opportunities by category (all, ai-agent, open-source, web3-research, algorithms), minimum prize in USD, maximum estimated hours, and search query. Updates the board view.",
      effect: "read",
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
      execute: (args) => App.page.filterOpportunities(args || {})
    });

    actions.register({
      name: "add_to_shortlist",
      description: "Add one opportunity to the visitor's sprint shortlist by its exact opportunityId from get_desk_state. Increments shortlistVersion.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {
          opportunityId: { type: "string" }
        },
        required: ["opportunityId"],
        additionalProperties: false
      },
      execute: (args) => App.page.addToShortlist(args)
    });

    actions.register({
      name: "remove_from_shortlist",
      description: "Remove one opportunity from the visitor's sprint shortlist by its exact opportunityId. Increments shortlistVersion.",
      effect: "write",
      inputSchema: {
        type: "object",
        properties: {
          opportunityId: { type: "string" }
        },
        required: ["opportunityId"],
        additionalProperties: false
      },
      execute: (args) => App.page.removeFromShortlist(args)
    });

    actions.register({
      name: "lock_submission_plan",
      description: "Seal an immutable local commitment receipt with a WebCrypto SHA-256 fingerprint for the current sprint shortlist. Irreversible: requires builderName, weeklyHours (2-80), and the exact current shortlistVersion from get_desk_state.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        properties: {
          builderName: { type: "string" },
          weeklyHours: { type: "number", minimum: 2, maximum: 80 },
          expectedVersion: { type: "integer", minimum: 1 }
        },
        required: ["builderName", "weeklyHours", "expectedVersion"],
        additionalProperties: false
      },
      execute: (args) => App.page.lockSubmissionPlan(args)
    });
  }
}

export const registerActions = SiteActions.registerActions;
