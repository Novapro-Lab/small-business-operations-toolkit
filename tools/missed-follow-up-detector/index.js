"use strict";

const { hoursSince } = require("../../lib/date-utils");

const DEFAULT_THRESHOLDS = {
  quote: 24,
  appointment: 12,
  reservation: 6,
  order: 4,
  support: 8,
  lead: 48,
  general: 24,
};

function normalizeRecords(input) {
  if (Array.isArray(input)) {
    return input;
  }

  if (input && Array.isArray(input.records)) {
    return input.records;
  }

  throw new Error("Input must be an array of records or an object with a records array.");
}

function resolveThreshold(record, overrides = {}) {
  const type = String(record.type || record.requestType || "general").toLowerCase();
  if (overrides[type] !== undefined) {
    return Number(overrides[type]);
  }
  return DEFAULT_THRESHOLDS[type] ?? DEFAULT_THRESHOLDS.general;
}

function riskFromOverdueHours(hours, threshold) {
  const ratio = hours / threshold;
  if (ratio >= 3) return "high";
  if (ratio >= 1.5) return "medium";
  return "low";
}

function recommendedAction(record, hours, riskLevel) {
  const type = record.type || record.requestType || "record";

  if (riskLevel === "high") {
    return `Contact ${record.customerName || "customer"} immediately and assign an owner for this ${type}.`;
  }
  if (riskLevel === "medium") {
    return `Send follow-up today and confirm status for this ${type}.`;
  }
  return `Schedule a standard follow-up for this ${type}.`;
}

function detectMissedFollowUps(input, options = {}) {
  const records = normalizeRecords(input);
  const now = options.now ? new Date(options.now) : new Date();
  const thresholdOverrides = input.thresholds || options.thresholds || {};

  const overdueRecords = [];

  for (const record of records) {
    const lastContactField =
      record.lastContactAt || record.last_contact_at || record.lastContact;
    const hours = hoursSince(lastContactField, now);

    if (hours === null) {
      overdueRecords.push({
        id: record.id || record.reference || "unknown",
        customerName: record.customerName || record.customer_name || record.name || "Unknown",
        type: record.type || record.requestType || "general",
        hoursSinceLastContact: null,
        thresholdHours: resolveThreshold(record, thresholdOverrides),
        riskLevel: "high",
        recommendedAction: "Add last contact date and assign follow-up owner.",
        reason: "Missing last contact timestamp.",
      });
      continue;
    }

    const thresholdHours = resolveThreshold(record, thresholdOverrides);

    if (hours > thresholdHours) {
      const riskLevel = riskFromOverdueHours(hours, thresholdHours);
      overdueRecords.push({
        id: record.id || record.reference || "unknown",
        customerName: record.customerName || record.customer_name || record.name || "Unknown",
        type: record.type || record.requestType || "general",
        hoursSinceLastContact: Math.round(hours * 10) / 10,
        thresholdHours,
        riskLevel,
        recommendedAction: recommendedAction(record, hours, riskLevel),
        reason: `No follow-up within ${thresholdHours} hour threshold.`,
      });
    }
  }

  overdueRecords.sort((a, b) => {
    const riskOrder = { high: 0, medium: 1, low: 2 };
    if (riskOrder[a.riskLevel] !== riskOrder[b.riskLevel]) {
      return riskOrder[a.riskLevel] - riskOrder[b.riskLevel];
    }
    return (b.hoursSinceLastContact ?? 9999) - (a.hoursSinceLastContact ?? 9999);
  });

  const summary = {
    totalRecords: records.length,
    overdueCount: overdueRecords.length,
    highRiskCount: overdueRecords.filter((item) => item.riskLevel === "high").length,
    mediumRiskCount: overdueRecords.filter((item) => item.riskLevel === "medium").length,
    lowRiskCount: overdueRecords.filter((item) => item.riskLevel === "low").length,
  };

  return {
    summary,
    overdueRecords,
    disclaimer:
      "Follow-up thresholds are configurable defaults. Review results before acting.",
  };
}

function runCli(argv) {
  const { readInputFile } = require("../../lib/read-input");
  const fileArg = argv[2];

  if (!fileArg) {
    console.error("Usage: node index.js <records.json|records.csv>");
    process.exit(1);
  }

  const result = detectMissedFollowUps(readInputFile(fileArg));
  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) {
  runCli(process.argv);
}

module.exports = { detectMissedFollowUps };
