"use strict";

const fs = require("node:fs");
const path = require("node:path");

function location(item) {
  if (!item.file) return "";
  return `${item.file}${item.line ? `:${item.line}` : ""}`;
}

function renderConsole(report) {
  const lines = [
    "OSS Security Checklist",
    `Repository: ${report.repository}`,
    `Score: ${report.score} / 100`,
    `Findings: ${report.counts.critical} critical, ${report.counts.high} high, ${report.counts.medium} medium, ${report.counts.low} low`,
    "",
  ];
  if (!report.findings.length) lines.push("No baseline findings detected.");
  for (const item of report.findings) {
    lines.push(
      `${item.severity.toUpperCase()} ${item.id}${location(item) ? ` ${location(item)}` : ""}`,
    );
    lines.push(item.title);
    if (item.evidence) lines.push(`Found: ${item.evidence}`);
    lines.push(`Recommendation: ${item.recommendation}`, "");
  }
  return lines.join("\n").trimEnd();
}

function renderMarkdown(report) {
  const lines = [
    "# OSS Security Checklist Report",
    "",
    `**Repository:** \`${report.repository}\`  `,
    `**Score:** ${report.score} / 100  `,
    `**Findings:** ${report.counts.critical} critical, ${report.counts.high} high, ${report.counts.medium} medium, ${report.counts.low} low`,
    "",
    "## Findings",
    "",
  ];
  if (!report.findings.length) lines.push("No baseline findings detected.");
  for (const item of report.findings) {
    lines.push(
      `### ${item.severity.toUpperCase()} ${item.id}: ${item.title}`,
      "",
    );
    if (location(item)) lines.push(`- Location: \`${location(item)}\``);
    if (item.evidence)
      lines.push(`- Found: \`${item.evidence.replaceAll("`", "\\`")}\``);
    lines.push(`- Recommendation: ${item.recommendation}`, "");
  }
  lines.push(
    "---",
    "",
    "This report covers baseline checks only. It is not a security audit.",
  );
  return lines.join("\n");
}

function renderJson(report) {
  return JSON.stringify(report, null, 2);
}

function writeReport(outputFile, content) {
  const absolute = path.resolve(outputFile);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  fs.writeFileSync(
    absolute,
    content.endsWith("\n") ? content : `${content}\n`,
    "utf8",
  );
  return absolute;
}

module.exports = { renderConsole, renderMarkdown, renderJson, writeReport };
