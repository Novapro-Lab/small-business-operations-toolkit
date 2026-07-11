"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const {
  estimateRevenueLeakage,
  formatMarkdownReport,
} = require("../tools/revenue-leakage-estimator/index.js");
const { readInputFile } = require("../lib/read-input.js");

const root = path.join(__dirname, "..");
const exampleFile = path.join(root, "examples/revenue-leakage-basic.json");

describe("revenue-leakage-estimator", () => {
  it("returns low, expected, and high estimates", () => {
    const input = readInputFile(exampleFile);
    const result = estimateRevenueLeakage(input);

    assert.ok(result.estimates.low <= result.estimates.expected);
    assert.ok(result.estimates.expected <= result.estimates.high);
    assert.ok(result.leakageDrivers.length > 0);
    assert.match(result.disclaimer, /not financial guarantees/i);
  });

  it("handles empty records with baseline recommendation", () => {
    const result = estimateRevenueLeakage({
      assumptions: { averageDealValue: 1000, conversionRate: 0.1 },
      records: [],
    });

    assert.equal(result.estimates.expected, 0);
    assert.ok(result.recommendedFixes.length > 0);
  });

  it("throws on invalid input", () => {
    assert.throws(() => estimateRevenueLeakage(null), /assumptions object/i);
  });

  it("formats markdown with estimate disclaimer", () => {
    const result = estimateRevenueLeakage(readInputFile(exampleFile));
    const md = formatMarkdownReport(result);
    assert.match(md, /Revenue Leakage Estimate/);
    assert.match(md, /not financial guarantees/i);
  });

  it("runs CLI with example file", () => {
    const script = path.join(root, "tools/revenue-leakage-estimator/index.js");
    const result = spawnSync(process.execPath, [script, exampleFile], { encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.doesNotThrow(() => JSON.parse(result.stdout));
  });
});
