"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const {
  scoreProcessClarity,
  formatMarkdownReport,
} = require("../tools/process-clarity-scorecard/index.js");
const { readInputFile } = require("../lib/read-input.js");

const root = path.join(__dirname, "..");
const exampleFile = path.join(root, "examples/process-clarity.json");

describe("process-clarity-scorecard", () => {
  it("scores a documented process highly", () => {
    const input = readInputFile(exampleFile);
    const result = scoreProcessClarity(input);

    assert.ok(result.clarityScore >= 60);
    assert.ok(result.scoringFactors.length > 0);
  });

  it("identifies gaps in a weak process", () => {
    const result = scoreProcessClarity({ processName: "Untitled" });

    assert.ok(result.clarityScore < 30);
    assert.ok(result.documentationGaps.length > 0);
    assert.ok(result.ownershipIssues.length > 0);
  });

  it("throws on invalid input", () => {
    assert.throws(() => scoreProcessClarity(undefined), /process description/i);
  });

  it("formats markdown report", () => {
    const result = scoreProcessClarity({ processName: "Test", owner: "Owner", steps: ["1", "2", "3", "4"] });
    const md = formatMarkdownReport(result);
    assert.match(md, /Process Clarity Scorecard/);
  });

  it("runs CLI with example file", () => {
    const script = path.join(root, "tools/process-clarity-scorecard/index.js");
    const result = spawnSync(process.execPath, [script, exampleFile], { encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.doesNotThrow(() => JSON.parse(result.stdout));
  });
});
