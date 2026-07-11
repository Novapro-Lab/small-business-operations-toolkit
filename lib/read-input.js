"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { parseCsv } = require("./simple-csv");

function readInputFile(filePath) {
  if (!filePath || typeof filePath !== "string") {
    throw new Error("A file path is required.");
  }

  const resolved = path.resolve(filePath);

  if (!fs.existsSync(resolved)) {
    throw new Error(`File not found: ${resolved}`);
  }

  const raw = fs.readFileSync(resolved, "utf8");
  const ext = path.extname(resolved).toLowerCase();

  if (ext === ".json") {
    return JSON.parse(raw);
  }

  if (ext === ".csv") {
    return parseCsv(raw);
  }

  throw new Error(`Unsupported file type "${ext}". Use .json or .csv.`);
}

module.exports = { readInputFile };
