"use strict";

const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");

const { triageCustomerRequest } = require("../tools/customer-request-triage/index.js");

const root = path.join(__dirname, "..");
const exampleFile = path.join(root, "examples/customer-request-quote.json");

describe("customer-request-triage", () => {
  it("triages a complete quote request", () => {
    const result = triageCustomerRequest({
      requestType: "quote",
      customerName: "Brightline Studios",
      serviceType: "Office renovation",
      contactEmail: "ops@brightline.example",
      scopeSummary: "Refresh two conference rooms",
    });

    assert.equal(result.requestCategory, "quote");
    assert.equal(result.completenessScore, 100);
    assert.equal(result.missingFields.length, 0);
    assert.match(result.recommendedNextAction, /quote/i);
  });

  it("detects missing fields and requires human review", () => {
    const result = triageCustomerRequest({
      requestType: "quote",
      customerName: "Test Co",
    });

    assert.ok(result.completenessScore < 100);
    assert.ok(result.missingFields.length > 0);
    assert.equal(result.humanReviewNeeded, true);
    assert.match(result.suggestedResponseMessage, /please share/i);
  });

  it("infers support type from message text", () => {
    const result = triageCustomerRequest({
      customerName: "Oak Street",
      contactEmail: "help@oak.example",
      message: "We have a support issue with our billing portal",
    });

    assert.equal(result.requestCategory, "support");
    assert.equal(result.humanReviewNeeded, true);
  });

  it("throws on invalid input", () => {
    assert.throws(() => triageCustomerRequest(undefined), /request object/i);
  });

  it("runs CLI with example file", () => {
    const script = path.join(root, "tools/customer-request-triage/index.js");
    const result = spawnSync(process.execPath, [script, exampleFile], { encoding: "utf8" });
    assert.equal(result.status, 0);
    const parsed = JSON.parse(result.stdout);
    assert.equal(parsed.requestCategory, "quote");
  });
});
