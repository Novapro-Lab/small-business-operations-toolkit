"use strict";

function parseDate(value) {
  if (!value) {
    return null;
  }

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function hoursSince(dateValue, now = new Date()) {
  const date = parseDate(dateValue);
  if (!date) {
    return null;
  }

  return (now.getTime() - date.getTime()) / (1000 * 60 * 60);
}

function daysSince(dateValue, now = new Date()) {
  const hours = hoursSince(dateValue, now);
  return hours === null ? null : hours / 24;
}

module.exports = { parseDate, hoursSince, daysSince };
