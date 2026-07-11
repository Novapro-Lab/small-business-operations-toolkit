"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const { detectMissedFollowUps } = require("../tools/missed-follow-up-detector/index.js");
const { readInputFile } = require("../lib/read-input.js");

const root = path.join(__dirname, "..");
const jsonExample = path.join(root, "examples/missed-follow-ups.json");
const csvExample = path.join(root, "examples/missed-follow-ups.csv");
const fixedNow = "2026-07-11T16:00:00Z";

describe("missed-follow-up-detector", () => {
  it("finds overdue records sorted by risk", () => {
    const input = readInputFile(jsonExample);
    const result = detectMissedFollowUps(input, { now: fixedNow });

    assert.ok(result.summary.overdueCount > 0);
    assert.ok(result.overdueRecords.length > 0);
    assert.equal(result.overdueRecords[0].riskLevel, "high");
  });

  it("flags missing last contact as high risk", () => {
    const result = detectMissedFollowUps(
      {
        records: [{ id: "X-1", customerName: "No Date Co", type: "quote" }],
      },
      { now: fixedNow },
    );

    assert.equal(result.overdueRecords.length, 1);
    assert.equal(result.overdueRecords[0].riskLevel, "high");
    assert.match(result.overdueRecords[0].reason, /Missing last contact/i);
  });

  it("supports CSV input via read-input", () => {
    const rows = readInputFile(csvExample);
    assert.ok(Array.isArray(rows));
    assert.ok(rows.length > 0);

    const result = detectMissedFollowUps(rows, { now: fixedNow });
    assert.ok(result.summary.totalRecords > 0);
  });

  it("throws on invalid input shape", () => {
    assert.throws(() => detectMissedFollowUps({}), /array/i);
  });

  it("runs CLI with JSON example", () => {
    const script = path.join(root, "tools/missed-follow-up-detector/index.js");
    const result = spawnSync(process.execPath, [script, jsonExample], { encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.doesNotThrow(() => JSON.parse(result.stdout));
  });
});
