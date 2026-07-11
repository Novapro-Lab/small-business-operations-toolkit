"use strict";

function heading(title) {
  return `# ${title}\n`;
}

function section(title) {
  return `\n## ${title}\n\n`;
}

function bulletList(items) {
  if (!items || items.length === 0) {
    return "_None._\n";
  }
  return items.map((item) => `- ${item}`).join("\n") + "\n";
}

function keyValueBlock(entries) {
  return entries.map(([key, value]) => `- **${key}:** ${value}`).join("\n") + "\n";
}

function disclaimer(text) {
  return `\n---\n\n_${text}_\n`;
}

module.exports = {
  heading,
  section,
  bulletList,
  keyValueBlock,
  disclaimer,
};
