"use strict";

const { clamp, asArray, hasText } = require("../../lib/scoring");

const REQUEST_TYPES = [
  "quote",
  "appointment",
  "reservation",
  "order",
  "support",
  "general inquiry",
];

const REQUIRED_FIELDS = {
  quote: ["customerName", "serviceType", "contactEmail", "scopeSummary"],
  appointment: ["customerName", "contactEmail", "preferredDate", "serviceType"],
  reservation: ["customerName", "contactPhone", "date", "partySize", "serviceType"],
  order: ["customerName", "contactEmail", "items", "deliveryOrPickup"],
  support: ["customerName", "contactEmail", "issueSummary"],
  "general inquiry": ["customerName", "contactEmail", "message"],
};

const URGENCY_KEYWORDS = {
  high: ["urgent", "asap", "today", "emergency", "immediate"],
  medium: ["soon", "this week", "tomorrow"],
};

function detectRequestType(input) {
  if (hasText(input.requestType)) {
    const normalized = input.requestType.toLowerCase().trim();
    if (REQUEST_TYPES.includes(normalized)) {
      return normalized;
    }
  }

  const text = [
    input.subject,
    input.message,
    input.serviceType,
    input.notes,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (/quote|estimate|pricing|proposal/.test(text)) return "quote";
  if (/appointment|consult|meeting|visit/.test(text)) return "appointment";
  if (/reservation|book|booking|schedule/.test(text)) return "reservation";
  if (/order|purchase|checkout|delivery/.test(text)) return "order";
  if (/support|issue|problem|broken|refund/.test(text)) return "support";
  return "general inquiry";
}

function detectUrgency(input) {
  if (hasText(input.urgency)) {
    return input.urgency.toLowerCase();
  }

  const text = [input.subject, input.message, input.notes].filter(Boolean).join(" ").toLowerCase();

  if (URGENCY_KEYWORDS.high.some((word) => text.includes(word))) {
    return "high";
  }
  if (URGENCY_KEYWORDS.medium.some((word) => text.includes(word))) {
    return "medium";
  }
  return "normal";
}

function triageCustomerRequest(input) {
  if (!input || typeof input !== "object") {
    throw new Error("Input must be a customer request object.");
  }

  const requestCategory = detectRequestType(input);
  const required = REQUIRED_FIELDS[requestCategory] ?? REQUIRED_FIELDS["general inquiry"];
  const missingFields = required.filter((field) => !hasText(String(input[field] ?? "")));

  const completenessScore = clamp(
    Math.round(((required.length - missingFields.length) / required.length) * 100),
    0,
    100,
  );

  const urgency = detectUrgency(input);
  const humanReviewNeeded =
    urgency === "high" ||
    missingFields.length > 0 ||
    requestCategory === "support" ||
    Boolean(input.requiresHumanReview);

  let recommendedNextAction = "Send acknowledgment and gather missing details.";
  if (missingFields.length === 0 && requestCategory === "quote") {
    recommendedNextAction = "Review scope and prepare a quote draft.";
  } else if (missingFields.length === 0 && requestCategory === "reservation") {
    recommendedNextAction = "Confirm availability and send booking confirmation.";
  } else if (missingFields.length === 0 && requestCategory === "order") {
    recommendedNextAction = "Validate order details and confirm fulfillment timing.";
  } else if (missingFields.length === 0 && requestCategory === "support") {
    recommendedNextAction = "Assign to support owner and respond with next update time.";
  } else if (missingFields.length === 0) {
    recommendedNextAction = "Respond with clear next steps and owner assignment.";
  }

  const suggestedResponseMessage = buildSuggestedMessage(
    input,
    requestCategory,
    missingFields,
    urgency,
  );

  return {
    requestCategory,
    completenessScore,
    missingFields,
    urgency,
    recommendedNextAction,
    humanReviewNeeded,
    suggestedResponseMessage,
    disclaimer:
      "This triage output is a practical decision aid. It is not a guarantee.",
  };
}

function buildSuggestedMessage(input, category, missingFields, urgency) {
  const name = input.customerName || "there";

  if (missingFields.length > 0) {
    return `Hi ${name}, thanks for reaching out about your ${category} request. To move forward, please share: ${missingFields.join(", ")}.`;
  }

  if (urgency === "high") {
    return `Hi ${name}, we received your ${category} request and will review it shortly. A team member will follow up as a priority.`;
  }

  return `Hi ${name}, thanks for your ${category} request. We have the details we need and will follow up with next steps soon.`;
}

function runCli(argv) {
  const { readInputFile } = require("../../lib/read-input");
  const fileArg = argv[2];

  if (!fileArg) {
    console.error("Usage: node index.js <request.json>");
    process.exit(1);
  }

  const result = triageCustomerRequest(readInputFile(fileArg));
  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) {
  runCli(process.argv);
}

module.exports = { triageCustomerRequest };
