"use strict";

const { clamp, asArray, hasText } = require("../../lib/scoring");
const { heading, section, bulletList, keyValueBlock, disclaimer } = require("../../lib/format-report");

function scoreProcessClarity(input) {
  if (!input || typeof input !== "object") {
    throw new Error("Input must be a process description object.");
  }

  let score = 0;
  const weakAreas = [];
  const ownershipIssues = [];
  const missingRules = [];
  const unclearHandoffs = [];
  const documentationGaps = [];
  const recommendedDocumentationTasks = [];
  const factors = [];

  if (hasText(input.processName)) {
    score += 8;
    factors.push("Process name defined (+8)");
  } else {
    documentationGaps.push("Process name is missing.");
  }

  if (hasText(input.owner)) {
    score += 15;
    factors.push("Owner defined (+15)");
  } else {
    ownershipIssues.push("No named process owner.");
    recommendedDocumentationTasks.push("Assign a single accountable owner.");
  }

  const steps = asArray(input.steps);
  if (steps.length >= 4) {
    score += 20;
    factors.push("Four or more steps documented (+20)");
  } else if (steps.length >= 2) {
    score += 10;
    weakAreas.push("Steps exist but may be incomplete.");
  } else {
    documentationGaps.push("Workflow steps are not documented.");
    recommendedDocumentationTasks.push("Write step-by-step instructions from trigger to done.");
  }

  const handoffs = asArray(input.handoffs);
  if (handoffs.length > 0) {
    score += 12;
    factors.push("Handoffs listed (+12)");
  } else {
    unclearHandoffs.push("Handoffs between roles are not defined.");
    recommendedDocumentationTasks.push("Document who receives work at each handoff.");
  }

  const approvalRules = asArray(input.approvalRules);
  if (approvalRules.length > 0) {
    score += 12;
    factors.push("Approval rules listed (+12)");
  } else {
    missingRules.push("Approval and override rules are missing.");
  }

  const exceptions = asArray(input.exceptions);
  if (exceptions.length > 0) {
    score += 10;
    factors.push("Exceptions documented (+10)");
  } else {
    missingRules.push("Exception handling is not documented.");
  }

  if (hasText(input.definitionOfDone)) {
    score += 10;
    factors.push("Definition of done defined (+10)");
  } else {
    documentationGaps.push("Definition of done is unclear.");
  }

  if (asArray(input.systemsUsed).length > 0) {
    score += 8;
    factors.push("Systems used listed (+8)");
  } else {
    weakAreas.push("Systems and data sources are not listed.");
  }

  if (asArray(input.dataNeeded).length > 0) {
    score += 7;
    factors.push("Required data listed (+7)");
  } else {
    documentationGaps.push("Required input data is not listed.");
  }

  score = clamp(score, 0, 100);

  if (score < 60) {
    recommendedDocumentationTasks.push(
      "Run a short workshop to align on the current workflow before automation.",
    );
  }

  return {
    processName: input.processName || "Unnamed process",
    clarityScore: score,
    weakAreas,
    ownershipIssues,
    missingRules,
    unclearHandoffs,
    documentationGaps,
    recommendedDocumentationTasks: [...new Set(recommendedDocumentationTasks)],
    scoringFactors: factors,
    disclaimer:
      "This score is a practical decision aid. It is not a guarantee.",
  };
}

function formatMarkdownReport(result) {
  let md = heading(`Process Clarity Scorecard: ${result.processName}`);
  md += keyValueBlock([["Clarity score", `${result.clarityScore} / 100`]]);
  md += section("Weak areas");
  md += bulletList(result.weakAreas);
  md += section("Ownership issues");
  md += bulletList(result.ownershipIssues);
  md += section("Missing rules");
  md += bulletList(result.missingRules);
  md += section("Unclear handoffs");
  md += bulletList(result.unclearHandoffs);
  md += section("Documentation gaps");
  md += bulletList(result.documentationGaps);
  md += section("Recommended documentation tasks");
  md += bulletList(result.recommendedDocumentationTasks);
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

  const result = scoreProcessClarity(readInputFile(fileArg));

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
  scoreProcessClarity,
  formatMarkdownReport,
};
