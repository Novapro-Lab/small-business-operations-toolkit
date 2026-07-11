"use strict";

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function scoreToLevel(score) {
  if (score >= 80) {
    return "high";
  }
  if (score >= 60) {
    return "moderate";
  }
  if (score >= 40) {
    return "low";
  }
  return "not_ready";
}

function levelLabel(level) {
  const labels = {
    high: "High readiness",
    moderate: "Moderate readiness",
    low: "Low readiness",
    not_ready: "Not ready",
  };
  return labels[level] ?? level;
}

function riskFromScore(score, invert = false) {
  const normalized = invert ? 100 - score : score;
  if (normalized >= 75) {
    return "high";
  }
  if (normalized >= 50) {
    return "medium";
  }
  return "low";
}

function asArray(value) {
  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

module.exports = {
  clamp,
  scoreToLevel,
  levelLabel,
  riskFromScore,
  asArray,
  hasText,
};
