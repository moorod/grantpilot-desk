import test from "node:test";
import assert from "node:assert/strict";
import { App } from "../script.js";
import { registerActions as registerSiteActions } from "../site-actions.js";
import { registerActions as registerBridgeActions } from "../bridge/bridge-actions.js";
import { AssistantMount } from "../site.js";

function collectRegistry(registerFn) {
  const map = new Map();
  registerFn({
    register(def) {
      map.set(def.name, def);
    }
  });
  return map;
}

test("site-actions registers all 5 expected tools with proper effects", () => {
  const reg = collectRegistry(registerSiteActions);
  assert.deepEqual(
    Array.from(reg.keys()),
    [
      "get_desk_state",
      "filter_opportunities",
      "add_to_shortlist",
      "remove_from_shortlist",
      "lock_submission_plan"
    ]
  );
  assert.equal(reg.get("get_desk_state").effect, "read");
  assert.equal(reg.get("filter_opportunities").effect, "read");
  assert.equal(reg.get("add_to_shortlist").effect, "write");
  assert.equal(reg.get("remove_from_shortlist").effect, "write");
  assert.equal(reg.get("lock_submission_plan").effect, "irreversible");
});

test("bridge-actions shares only public read actions with callerOrigins=['*']", async () => {
  const reg = collectRegistry(registerBridgeActions);
  assert.deepEqual(Array.from(reg.keys()), ["get_desk_state", "filter_opportunities"]);
  for (const def of reg.values()) {
    assert.equal(def.effect, "read");
    assert.equal(def.availability, "bridge");
    assert.deepEqual(def.callerOrigins, ["*"]);
  }
  const pubState = await reg.get("get_desk_state").execute();
  assert.ok(Array.isArray(pubState.opportunities) && pubState.opportunities.length >= 5);
  assert.equal(pubState.shortlist, undefined, "Bridge must not expose visitor shortlist");
});

test("deterministic filtering, shortlist version guard, and SHA-256 sealing", async () => {
  App.page = new App();
  const filtered = App.page.filterOpportunities({ category: "ai-agent", minPrizeUsd: 10000, maxHours: 40 });
  assert.equal(filtered.ok, true);
  assert.ok(filtered.matches.some((m) => m.id === "open-agentic-web-2027"));

  // Unknown ID must fail cleanly without throwing
  const badAdd = App.page.addToShortlist({ opportunityId: "non-existent" });
  assert.equal(badAdd.ok, false);

  // Add valid opportunity -> version increments
  const vBefore = App.page.shortlistVersion;
  const added = App.page.addToShortlist({ opportunityId: "open-agentic-web-2027" });
  assert.equal(added.ok, true);
  assert.equal(App.page.shortlistVersion, vBefore + 1);

  // Stale expectedVersion must be refused
  const stale = await App.page.lockSubmissionPlan({
    builderName: "Alex Chen",
    weeklyHours: 15,
    expectedVersion: vBefore
  });
  assert.equal(stale.ok, false);
  assert.match(stale.reason, /Shortlist changed/);

  // Dialog reviewDetails returns readable fields for valid check
  const details = AssistantMount.reviewDetails("lock_submission_plan", {
    builderName: "Alex Chen",
    weeklyHours: 15,
    expectedVersion: App.page.shortlistVersion
  });
  assert.equal(details.Builder, "Alex Chen");
  assert.equal(details.refusal, undefined);

  // Valid version succeeds and produces a SHA-256 receipt
  const sealed = await App.page.lockSubmissionPlan({
    builderName: "Alex Chen",
    weeklyHours: 15,
    expectedVersion: App.page.shortlistVersion
  });
  assert.equal(sealed.ok, true);
  assert.match(sealed.receipt.receiptId, /^GP-/);
  assert.ok(sealed.receipt.sha256.length >= 16);
});
