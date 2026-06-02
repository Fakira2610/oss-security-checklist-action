"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { RULES } = require("./rules");

function location(item) {
  if (!item.file) return "";
  return `${item.file}${item.line ? `:${item.line}` : ""}`;
}

function severityLine(counts) {
  return `${counts.critical} critical, ${counts.high} high, ${counts.medium} medium, ${counts.low} low`;
}

function renderFindingLines(lines, item, { markdown = false, ignored = false } = {}) {
  if (markdown) {
    lines.push(
      `### ${item.severity.toUpperCase()} ${item.id}: ${item.title}`,
      "",
    );
    if (location(item)) lines.push(`- Location: \`${location(item)}\``);
    lines.push(`- Severity: ${item.severity}`);
    if (item.evidence)
      lines.push(`- Found: \`${item.evidence.replaceAll("`", "\\`")}\``);
    lines.push(`- Recommendation: ${item.recommendation}`);
    if (ignored) lines.push(`- Ignore reason: ${item.ignoredReason}`);
    lines.push("");
    return;
  }

  lines.push(
    `${item.severity.toUpperCase()} ${item.id}${location(item) ? ` ${location(item)}` : ""}`,
  );
  lines.push(item.title);
  lines.push(`Severity: ${item.severity}`);
  if (item.evidence) lines.push(`Found: ${item.evidence}`);
  lines.push(`Recommendation: ${item.recommendation}`);
  if (ignored) lines.push(`Ignore reason: ${item.ignoredReason}`);
  lines.push("");
}

function renderConsole(report) {
  const lines = [
    "OSS Security Checklist",
    `Repository: ${report.repository}`,
    `Score: ${report.score} / 100`,
    `Findings: ${severityLine(report.counts)}`,
    `Ignored: ${severityLine(report.ignoredCounts)}`,
    "",
  ];
  if (!report.findings.length) lines.push("No baseline findings detected.");
  for (const item of report.findings) renderFindingLines(lines, item);
  if (report.ignoredFindings.length) {
    lines.push("Ignored findings:");
    lines.push("");
    for (const item of report.ignoredFindings) {
      renderFindingLines(lines, item, { ignored: true });
    }
  }
  return lines.join("\n").trimEnd();
}

function renderMarkdown(report) {
  const lines = [
    "# OSS Security Checklist Report",
    "",
    `**Repository:** \`${report.repository}\`  `,
    `**Score:** ${report.score} / 100  `,
    `**Findings:** ${severityLine(report.counts)}  `,
    `**Ignored:** ${severityLine(report.ignoredCounts)}`,
    "",
    "## Findings",
    "",
  ];
  if (!report.findings.length) lines.push("No baseline findings detected.");
  for (const item of report.findings) {
    renderFindingLines(lines, item, { markdown: true });
  }
  if (report.ignoredFindings.length) {
    lines.push("## Ignored Findings", "");
    for (const item of report.ignoredFindings) {
      renderFindingLines(lines, item, { markdown: true, ignored: true });
    }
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

function sarifLevel(severity) {
  if (severity === "critical" || severity === "high") return "error";
  if (severity === "medium") return "warning";
  return "note";
}

function sarifLocations(item, report) {
  if (!item.file) return [];
  return [
    {
      physicalLocation: {
        artifactLocation: {
          uri: item.file,
          uriBaseId: "REPOSITORY_ROOT",
        },
        region: item.line ? { startLine: item.line } : undefined,
      },
    },
  ];
}

function renderSarif(report) {
  const rules = RULES.map((rule) => ({
    id: rule.id,
    name: rule.id,
    shortDescription: { text: rule.title },
    fullDescription: { text: rule.title },
    help: { text: rule.title },
    properties: { severity: rule.severity },
  }));

  const results = [...report.findings, ...report.ignoredFindings].map((item) => {
    const result = {
      ruleId: item.id,
      level: sarifLevel(item.severity),
      message: { text: item.title },
      locations: sarifLocations(item, report),
      properties: {
        severity: item.severity,
        recommendation: item.recommendation,
        repository: report.repository,
      },
    };
    if (item.ignored) {
      result.suppressions = [
        {
          kind: "external",
          status: "accepted",
          justification: item.ignoredReason,
        },
      ];
    }
    return result;
  });

  return JSON.stringify(
    {
      $schema:
        "https://schemastore.azurewebsites.net/schemas/json/sarif-2.1.0-rtm.5.json",
      version: "2.1.0",
      runs: [
        {
          tool: {
            driver: {
              name: "oss-security-checklist-action",
              informationUri:
                "https://github.com/akira2610/oss-security-checklist-action",
              rules,
            },
          },
          originalUriBaseIds: {
            REPOSITORY_ROOT: {
              uri: `${report.repository.replaceAll(path.sep, "/")}/`,
            },
          },
          properties: {
            repository: report.repository,
            score: report.score,
            counts: report.counts,
            ignoredCounts: report.ignoredCounts,
            ignoredFindings: report.ignoredFindings.map((item) => ({
              ruleId: item.id,
              severity: item.severity,
              file: item.file,
              line: item.line,
              recommendation: item.recommendation,
              reason: item.ignoredReason,
            })),
          },
          results,
        },
      ],
    },
    null,
    2,
  );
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

module.exports = {
  renderConsole,
  renderMarkdown,
  renderJson,
  renderSarif,
  writeReport,
};
