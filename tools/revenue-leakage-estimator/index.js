"use strict";

const { clamp, asArray } = require("../../lib/scoring");
const { heading, section, bulletList, keyValueBlock, disclaimer } = require("../../lib/format-report");
const { detectMissedFollowUps } = require("../missed-follow-up-detector/index.js");

function estimateRevenueLeakage(input) {
  if (!input || typeof input !== "object") {
    throw new Error("Input must be a business assumptions object.");
  }

  const assumptions = input.assumptions || {};
  const averageDealValue = Number(assumptions.averageDealValue ?? input.averageDealValue ?? 0);
  const conversionRate = Number(assumptions.conversionRate ?? input.conversionRate ?? 0.2);
  const records = asArray(input.records).length > 0 ? input.records : asArray(input.opportunities);

  let overdueCount = 0;
  let incompleteCount = 0;
  let delayedCount = 0;
  const drivers = [];

  if (records.length > 0) {
    const followUp = detectMissedFollowUps({ records, thresholds: input.thresholds });
    overdueCount = followUp.summary.overdueCount;
    if (overdueCount > 0) {
      drivers.push(`${overdueCount} records exceeded follow-up thresholds.`);
    }
  }

  for (const record of records) {
    if (!record.customerName || !record.contactEmail) {
      incompleteCount += 1;
    }
    if (record.status === "delayed" || record.stage === "stalled") {
      delayedCount += 1;
    }
  }

  if (incompleteCount > 0) {
    drivers.push(`${incompleteCount} records missing core customer fields.`);
  }
  if (delayedCount > 0) {
    drivers.push(`${delayedCount} records marked delayed or stalled.`);
  }

  const manualAdjustment = Number(input.manualLeakageEstimate ?? 0);
  const baseLeakageRecords = overdueCount + incompleteCount + delayedCount;

  const expected =
    baseLeakageRecords * averageDealValue * conversionRate + manualAdjustment;
  const low = expected * 0.6;
  const high = expected * 1.4;

  const recommendedFixes = [];
  if (overdueCount > 0) {
    recommendedFixes.push("Define follow-up ownership and daily overdue review.");
  }
  if (incompleteCount > 0) {
    recommendedFixes.push("Require minimum intake fields before a request enters the pipeline.");
  }
  if (delayedCount > 0) {
    recommendedFixes.push("Review stalled stages and set explicit next actions.");
  }
  if (recommendedFixes.length === 0) {
    recommendedFixes.push("Maintain current follow-up discipline and monitor weekly.");
  }

  return {
    estimates: {
      low: Math.round(low * 100) / 100,
      expected: Math.round(expected * 100) / 100,
      high: Math.round(high * 100) / 100,
    },
    leakageDrivers: drivers,
    assumptionsUsed: {
      averageDealValue,
      conversionRate,
      recordsReviewed: records.length,
      overdueCount,
      incompleteCount,
      delayedCount,
      manualAdjustment,
    },
    recommendedFixes,
    disclaimer:
      "These figures are estimates for planning purposes. They are not financial guarantees or professional advice.",
  };
}

function formatMarkdownReport(result) {
  let md = heading("Revenue Leakage Estimate");
  md += section("Estimated range");
  md += keyValueBlock([
    ["Low", `$${result.estimates.low}`],
    ["Expected", `$${result.estimates.expected}`],
    ["High", `$${result.estimates.high}`],
  ]);
  md += section("Leakage drivers");
  md += bulletList(result.leakageDrivers);
  md += section("Assumptions used");
  md += bulletList(
    Object.entries(result.assumptionsUsed).map(([key, value]) => `${key}: ${value}`),
  );
  md += section("Recommended fixes");
  md += bulletList(result.recommendedFixes);
  md += disclaimer(result.disclaimer);
  return md;
}

function runCli(argv) {
  const { readInputFile } = require("../../lib/read-input");
  const args = argv.slice(2);
  const markdown = args.includes("--markdown");
  const fileArg = args.find((arg) => !arg.startsWith("--"));

  if (!fileArg) {
    console.error("Usage: node index.js <leakage.json> [--markdown]");
    process.exit(1);
  }

  const result = estimateRevenueLeakage(readInputFile(fileArg));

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
  estimateRevenueLeakage,
  formatMarkdownReport,
};
