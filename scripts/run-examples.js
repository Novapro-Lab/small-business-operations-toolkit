"use strict";

const { spawnSync } = require("node:child_process");
const path = require("node:path");

const root = path.join(__dirname, "..");

const commands = [
  ["automation-readiness-checker", "examples/automation-readiness-service-business.json"],
  ["customer-request-triage", "examples/customer-request-quote.json"],
  ["missed-follow-up-detector", "examples/missed-follow-ups.json"],
  ["missed-follow-up-detector", "examples/missed-follow-ups.csv"],
  ["revenue-leakage-estimator", "examples/revenue-leakage-basic.json"],
  ["process-clarity-scorecard", "examples/process-clarity.json"],
  ["next-action-generator", "examples/next-action-request.json"],
];

let failed = 0;

for (const [tool, exampleFile] of commands) {
  const script = path.join(root, "tools", tool, "index.js");
  const input = path.join(root, exampleFile);
  const label = `${tool} ${exampleFile}`;

  const result = spawnSync(process.execPath, [script, input], {
    cwd: root,
    encoding: "utf8",
  });

  if (result.status !== 0) {
    failed += 1;
    console.error(`FAIL: ${label}`);
    console.error(result.stderr || result.stdout);
  } else {
    console.log(`OK: ${label}`);
  }
}

if (failed > 0) {
  process.exit(1);
}

console.log("All examples completed successfully.");
