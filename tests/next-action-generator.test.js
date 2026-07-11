"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const { generateNextAction } = require("../tools/next-action-generator/index.js");
const { readInputFile } = require("../lib/read-input.js");

const root = path.join(__dirname, "..");
const exampleFile = path.join(root, "examples/next-action-request.json");

describe("next-action-generator", () => {
  it("suggests quote draft for complete open quote", () => {
    const input = readInputFile(exampleFile);
    const result = generateNextAction(input);

    assert.match(result.recommendedNextAction, /quote/i);
    assert.equal(result.approvalNeeded, true);
    assert.ok(result.suggestedMessage);
  });

  it("requests missing fields first", () => {
    const result = generateNextAction({
      customerName: "Test Co",
      type: "quote",
      missingFields: ["contactEmail", "scopeSummary"],
    });

    assert.match(result.recommendedNextAction, /missing fields/i);
    assert.equal(result.statusLabel, "waiting_on_customer");
  });

  it("flags high risk for overdue records", () => {
    const result = generateNextAction({
      customerName: "Late Lead",
      type: "lead",
      status: "overdue",
    });

    assert.equal(result.riskLevel, "high");
    assert.equal(result.statusLabel, "follow_up_required");
  });

  it("throws on invalid input", () => {
    assert.throws(() => generateNextAction(null), /operational record/i);
  });

  it("runs CLI with example file", () => {
    const script = path.join(root, "tools/next-action-generator/index.js");
    const result = spawnSync(process.execPath, [script, exampleFile], { encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.doesNotThrow(() => JSON.parse(result.stdout));
  });
});
