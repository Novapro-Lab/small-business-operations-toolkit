"use strict";

const { hasText } = require("../../lib/scoring");

function generateNextAction(input) {
  if (!input || typeof input !== "object") {
    throw new Error("Input must be an operational record object.");
  }

  const status = String(input.status || "open").toLowerCase();
  const type = String(input.type || input.requestType || "general").toLowerCase();
  const urgency = String(input.urgency || "normal").toLowerCase();
  const missingFields = Array.isArray(input.missingFields) ? input.missingFields : [];
  const requiresApproval = Boolean(input.requiresApproval);
  const customerName = input.customerName || "customer";

  let recommendedNextAction = "Review record and assign owner.";
  let reason = "Default review rule applied.";
  let suggestedMessage = "";
  let approvalNeeded = requiresApproval;
  let riskLevel = "low";
  let statusLabel = "needs_review";

  if (missingFields.length > 0) {
    recommendedNextAction = `Request missing fields: ${missingFields.join(", ")}.`;
    reason = "Required intake fields are incomplete.";
    suggestedMessage = `Hi ${customerName}, please share ${missingFields.join(", ")} so we can continue.`;
    statusLabel = "waiting_on_customer";
    riskLevel = urgency === "high" ? "medium" : "low";
  } else if (status === "overdue" || status === "stalled") {
    recommendedNextAction = "Contact customer today and confirm next step.";
    reason = "Record is overdue or stalled.";
    suggestedMessage = `Hi ${customerName}, following up on your ${type} request. Please let us know if you still need assistance.`;
    statusLabel = "follow_up_required";
    riskLevel = "high";
  } else if (type === "quote" && status === "open") {
    recommendedNextAction = "Prepare quote draft and schedule internal review.";
    reason = "Quote request has minimum required details.";
    suggestedMessage = `Hi ${customerName}, we are preparing your quote and will send it shortly.`;
    approvalNeeded = true;
    statusLabel = "in_progress";
    riskLevel = "medium";
  } else if (type === "support") {
    recommendedNextAction = "Assign support owner and send expected response time.";
    reason = "Support requests require tracked ownership.";
    suggestedMessage = `Hi ${customerName}, your support request is assigned. We will update you within one business day.`;
    statusLabel = "assigned";
    riskLevel = urgency === "high" ? "high" : "medium";
  } else if (type === "reservation" || type === "appointment") {
    recommendedNextAction = "Confirm availability and send confirmation message.";
    reason = "Scheduling request appears complete.";
    suggestedMessage = `Hi ${customerName}, we are confirming availability for your ${type}.`;
    statusLabel = "scheduling";
    riskLevel = "low";
  } else if (status === "closed") {
    recommendedNextAction = "No action required.";
    reason = "Record is already closed.";
    statusLabel = "closed";
    riskLevel = "low";
  } else {
    recommendedNextAction = "Send acknowledgment and set follow-up reminder.";
    reason = "Standard open-record handling rule.";
    suggestedMessage = `Hi ${customerName}, thanks for your message. We will follow up soon.`;
    statusLabel = "acknowledged";
  }

  if (input.amount && Number(input.amount) > 5000) {
    approvalNeeded = true;
    riskLevel = "high";
    reason += " High-value record flagged for approval.";
  }

  return {
    recommendedNextAction,
    reason: reason.trim(),
    suggestedMessage: hasText(suggestedMessage) ? suggestedMessage : null,
    approvalNeeded,
    riskLevel,
    statusLabel,
    disclaimer:
      "This recommendation uses transparent rules. It is not a guarantee.",
  };
}

function runCli(argv) {
  const { readInputFile } = require("../../lib/read-input");
  const fileArg = argv[2];

  if (!fileArg) {
    console.error("Usage: node index.js <record.json>");
    process.exit(1);
  }

  const result = generateNextAction(readInputFile(fileArg));
  console.log(JSON.stringify(result, null, 2));
}

if (require.main === module) {
  runCli(process.argv);
}

module.exports = { generateNextAction };
