"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const {
  evaluateAutomationReadiness,
  formatMarkdownReport,
} = require("../tools/automation-readiness-checker/index.js");

const root = path.join(__dirname, "..");
const exampleFile = path.join(root, "examples/automation-readiness-service-business.json");

describe("automation-readiness-checker", () => {
  it("scores a well-documented process in a reasonable range", () => {
    const result = evaluateAutomationReadiness({
      processName: "Custom Service Quote Workflow",
      frequency: "weekly",
      owner: "Operations Manager",
      steps: ["a", "b", "c", "d", "e"],
      exceptions: ["rush"],
      dataSources: ["sheet"],
      approvalRules: ["manager approval"],
      customerImpact: "Delays hurt win rate",
      revenueImpact: "$2400 average",
      riskLevel: "medium",
      currentPainPoints: ["duplicate entry"],
    });

    assert.ok(result.readinessScore >= 60 && result.readinessScore <= 100);
    assert.ok(["moderate", "high"].includes(result.readinessLevel));
    assert.ok(result.readyToAutomate.length > 0);
    assert.ok(result.disclaimer.includes("not a guarantee"));
  });

  it("flags a weak process with blockers", () => {
    const result = evaluateAutomationReadiness({
      processName: "Ad hoc task",
      frequency: "rare",
      riskLevel: "critical",
    });

    assert.ok(result.readinessScore < 40);
    assert.ok(result.blockers.length > 0);
    assert.ok(result.recommendedNextSteps.length > 0);
  });

  it("throws on invalid input", () => {
    assert.throws(() => evaluateAutomationReadiness(null), /process object/i);
  });

  it("formats markdown report", () => {
    const result = evaluateAutomationReadiness({ processName: "Test", owner: "Owner", steps: ["1"] });
    const md = formatMarkdownReport(result);
    assert.match(md, /Automation Readiness/);
    assert.match(md, /not a guarantee/i);
  });

  it("runs CLI with example file", () => {
    const script = path.join(root, "tools/automation-readiness-checker/index.js");
    const result = spawnSync(process.execPath, [script, exampleFile], { encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.doesNotThrow(() => JSON.parse(result.stdout));
  });
});
