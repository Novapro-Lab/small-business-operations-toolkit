"use strict";

const { clamp, scoreToLevel, levelLabel, asArray, hasText } = require("../../lib/scoring");
const { heading, section, bulletList, keyValueBlock, disclaimer } = require("../../lib/format-report");

const FREQUENCY_SCORES = {
  daily: 15,
  weekly: 12,
  monthly: 8,
  quarterly: 5,
  ad_hoc: 3,
  rare: 2,
};

const RISK_PENALTY = {
  low: 0,
  medium: 8,
  high: 18,
  critical: 25,
};

function evaluateAutomationReadiness(input) {
  if (!input || typeof input !== "object") {
    throw new Error("Input must be a process object.");
  }

  const processName = input.processName || "Unnamed process";
  const steps = asArray(input.steps);
  const exceptions = asArray(input.exceptions);
  const dataSources = asArray(input.dataSources);
  const approvalRules = asArray(input.approvalRules);
  const painPoints = asArray(input.currentPainPoints);
  const frequency = String(input.frequency || "ad_hoc").toLowerCase().replace(/\s+/g, "_");

  let score = 0;
  const readyToAutomate = [];
  const humanControlled = [];
  const blockers = [];
  const nextSteps = [];
  const factors = [];

  if (hasText(input.owner)) {
    score += 15;
    factors.push("Process owner is defined (+15)");
  } else {
    blockers.push("No clear process owner.");
    nextSteps.push("Assign one owner accountable for outcomes and exceptions.");
  }

  if (steps.length >= 3) {
    score += 15;
    readyToAutomate.push("Repeatable steps are documented.");
    factors.push("Three or more steps documented (+15)");
  } else if (steps.length > 0) {
    score += 8;
    blockers.push("Steps are partially documented.");
    nextSteps.push("Document the full workflow from trigger to done.");
  } else {
    blockers.push("Workflow steps are missing.");
    nextSteps.push("Map the process on paper before choosing software.");
  }

  if (exceptions.length > 0) {
    score += 10;
    humanControlled.push("Known exceptions should stay human-reviewed.");
    factors.push("Exceptions are named (+10)");
  } else {
    blockers.push("Exceptions are not documented.");
    nextSteps.push("List common edge cases and who handles them.");
  }

  score += FREQUENCY_SCORES[frequency] ?? 3;
  factors.push(`Frequency "${frequency}" (+${FREQUENCY_SCORES[frequency] ?? 3})`);

  if (approvalRules.length > 0) {
    score += 12;
    readyToAutomate.push("Approval rules can be encoded as workflow checks.");
    factors.push("Approval rules documented (+12)");
  } else {
    blockers.push("Approval rules are unclear.");
    humanControlled.push("Approvals and overrides.");
    nextSteps.push("Define who can approve, reject, or override each step.");
  }

  if (dataSources.length > 0) {
    score += 10;
    readyToAutomate.push("Data sources are identified for integration planning.");
    factors.push("Data sources listed (+10)");
  } else {
    blockers.push("Data sources are unknown.");
    nextSteps.push("List where customer, order, and status data live today.");
  }

  if (hasText(input.customerImpact)) {
    score += 5;
    factors.push("Customer impact described (+5)");
  }

  if (hasText(input.revenueImpact)) {
    score += 5;
    readyToAutomate.push("Revenue-sensitive steps are worth prioritizing once stable.");
    factors.push("Revenue impact described (+5)");
  }

  if (painPoints.length > 0) {
    score += 5;
    factors.push("Pain points identified (+5)");
  }

  const riskLevel = String(input.riskLevel || "medium").toLowerCase();
  const riskPenalty = RISK_PENALTY[riskLevel] ?? RISK_PENALTY.medium;
  score -= riskPenalty;
  factors.push(`Risk level "${riskLevel}" (-${riskPenalty})`);

  if (riskLevel === "high" || riskLevel === "critical") {
    humanControlled.push("High-risk decisions and customer-facing exceptions.");
  }

  humanControlled.push(
    "Pricing exceptions, refunds, contractual commitments, and sensitive messages.",
  );

  score = clamp(Math.round(score), 0, 100);
  const readinessLevel = scoreToLevel(score);

  if (score < 60) {
    nextSteps.push("Stabilize the process before buying or building automation.");
  } else if (score < 80) {
    nextSteps.push("Pilot automation on the most repeatable slice of the workflow.");
  } else {
    nextSteps.push("Define monitoring, rollback, and owner alerts before go-live.");
  }

  return {
    processName,
    readinessScore: score,
    readinessLevel,
    readinessLabel: levelLabel(readinessLevel),
    readyToAutomate: [...new Set(readyToAutomate)],
    humanControlled: [...new Set(humanControlled)],
    blockers: [...new Set(blockers)],
    recommendedNextSteps: [...new Set(nextSteps)],
    scoringFactors: factors,
    disclaimer:
      "This score is a practical decision aid. It is not a guarantee.",
  };
}

function formatMarkdownReport(result) {
  let md = heading(`Automation Readiness: ${result.processName}`);
  md += keyValueBlock([
    ["Score", `${result.readinessScore} / 100`],
    ["Level", result.readinessLabel],
  ]);
  md += section("Ready to automate");
  md += bulletList(result.readyToAutomate);
  md += section("Keep human-controlled");
  md += bulletList(result.humanControlled);
  md += section("Blockers");
  md += bulletList(result.blockers);
  md += section("Recommended next steps");
  md += bulletList(result.recommendedNextSteps);
  md += section("Scoring factors");
  md += bulletList(result.scoringFactors);
  md += disclaimer(result.disclaimer);
  return md;
}

function runCli(argv) {
  const { readInputFile } = require("../../lib/read-input");
  const args = argv.slice(2);
  const markdown = args.includes("--markdown");
  const fileArg = args.find((arg) => !arg.startsWith("--"));

  if (!fileArg) {
    console.error("Usage: node index.js <process.json> [--markdown]");
    process.exit(1);
  }

  const input = readInputFile(fileArg);
  const result = evaluateAutomationReadiness(input);

  if (markdown) {
    console.log(formatMarkdownReport(result));
  } else {
    console.log(JSON.stringify(result, null, 2));
  }
}

if (require.main === module) {
  runCli(process.argv);
}

module.exports = {
  evaluateAutomationReadiness,
  formatMarkdownReport,
};
