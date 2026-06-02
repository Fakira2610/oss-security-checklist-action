"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { scanRepository } = require("./scanner");
const {
  renderMarkdown,
  renderJson,
  renderSarif,
  writeReport,
} = require("./reporters");

const severityRank = { none: 99, low: 1, medium: 2, high: 3, critical: 4 };

function appendFileFromEnv(name, line) {
  const file = process.env[name];
  if (file) fs.appendFileSync(file, `${line}\n`, "utf8");
}

function setOutput(name, value) {
  appendFileFromEnv("GITHUB_OUTPUT", `${name}=${value}`);
}

function run() {
  try {
    const root = path.resolve(
      process.env.INPUT_PATH || process.env.GITHUB_WORKSPACE || ".",
    );
    const format = (
      process.env["INPUT_REPORT-FORMAT"] || "markdown"
    ).toLowerCase();
    const threshold = (
      process.env["INPUT_FAIL-ON-SEVERITY"] || "high"
    ).toLowerCase();
    const defaultName =
      format === "json"
        ? "security-checklist-report.json"
        : format === "sarif"
          ? "security-checklist-report.sarif"
          : "security-checklist-report.md";
    const outputFile = path.resolve(
      process.env["INPUT_OUTPUT-FILE"] || defaultName,
    );
    const report = scanRepository(root);
    const rendered =
      format === "json"
        ? renderJson(report)
        : format === "sarif"
          ? renderSarif(report)
          : renderMarkdown(report);
    writeReport(outputFile, rendered);

    setOutput("score", String(report.score));
    setOutput("finding-count", String(report.findings.length));
    setOutput("report-path", outputFile);
    appendFileFromEnv("GITHUB_STEP_SUMMARY", renderMarkdown(report));

    console.log(`OSS Security Checklist score: ${report.score} / 100`);
    console.log(`Report: ${outputFile}`);

    const shouldFail = report.findings.some(
      (item) =>
        severityRank[item.severity] >=
        (severityRank[threshold] ?? severityRank.high),
    );
    if (shouldFail && threshold !== "none") {
      console.error(
        `Findings at or above '${threshold}' severity were detected.`,
      );
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.stack : String(error));
    process.exitCode = 1;
  }
}

if (require.main === module) run();
module.exports = { run };
