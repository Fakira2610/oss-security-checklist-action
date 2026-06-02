"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { scanRepository } = require("../src/scanner");
const {
  renderConsole,
  renderJson,
  renderMarkdown,
  renderSarif,
} = require("../src/reporters");

function fixture(name) {
  return path.join(__dirname, "fixtures", name);
}

test("safe repository has no findings", () => {
  const report = scanRepository(fixture("safe-repo"));
  assert.equal(report.score, 100);
  assert.deepEqual(report.findings, []);
});

test("vulnerable repository reports expected baseline issues", () => {
  const report = scanRepository(fixture("vulnerable-repo"));
  const ids = new Set(report.findings.map((item) => item.id));
  for (const id of [
    "REPO001",
    "REPO002",
    "REPO003",
    "REPO004",
    "ACT001",
    "ACT003",
    "ACT005",
    "ACT006",
    "INJ001",
    "INJ002",
    "INJ003",
  ]) {
    assert.ok(ids.has(id), `expected ${id}`);
  }
  assert.equal(report.score, 0);
});

test("ignored rules are excluded from score and listed separately", () => {
  const tempRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), "oss-security-checklist-ignore-"),
  );
  fs.mkdirSync(path.join(tempRoot, ".github"), { recursive: true });
  fs.writeFileSync(path.join(tempRoot, "SECURITY.md"), "# Security\n", "utf8");
  fs.writeFileSync(
    path.join(tempRoot, ".github", "dependabot.yml"),
    "version: 2\nupdates: []\n",
    "utf8",
  );
  fs.writeFileSync(
    path.join(tempRoot, ".oss-security-checklist.yml"),
    [
      "ignore:",
      "  - rule: REPO002",
      "    reason: Licensing is handled in the parent monorepo.",
      "  - rule: REPO003",
      "    reason: Documentation lives in a separate repository.",
      "",
    ].join("\n"),
    "utf8",
  );

  const report = scanRepository(tempRoot);
  const ids = new Set(report.findings.map((item) => item.id));
  const ignoredIds = new Set(report.ignoredFindings.map((item) => item.id));

  assert.equal(report.score, 100);
  assert.deepEqual(report.findings, []);
  assert.equal(ids.has("REPO003"), false);
  assert.equal(ids.has("REPO002"), false);
  assert.equal(ignoredIds.has("REPO003"), true);
  assert.equal(ignoredIds.has("REPO002"), true);
  assert.equal(report.ignoredFindings[0].ignoredReason.length > 0, true);

  const consoleReport = renderConsole(report);
  const markdownReport = renderMarkdown(report);
  const jsonReport = JSON.parse(renderJson(report));
  const sarifReport = JSON.parse(renderSarif(report));

  assert.match(consoleReport, /Ignored findings:/);
  assert.match(markdownReport, /## Ignored Findings/);
  assert.equal(jsonReport.ignoredFindings.length, 2);
  assert.equal(sarifReport.version, "2.1.0");
  assert.equal(sarifReport.runs[0].results.some((item) => item.suppressions), true);
});

test("invalid ignore entries require a non-empty reason", () => {
  const tempRoot = fs.mkdtempSync(
    path.join(os.tmpdir(), "oss-security-checklist-invalid-config-"),
  );
  fs.cpSync(fixture("vulnerable-repo"), tempRoot, { recursive: true });
  fs.writeFileSync(
    path.join(tempRoot, ".oss-security-checklist.yml"),
    ["ignore:", "  - rule: REPO003", "    reason:", ""].join("\n"),
    "utf8",
  );

  assert.throws(
    () => scanRepository(tempRoot),
    /Invalid config file .*'reason' must not be empty\./,
  );
});

test("sarif output includes required result metadata", () => {
  const report = scanRepository(fixture("vulnerable-repo"));
  const sarif = JSON.parse(renderSarif(report));
  const act001 = sarif.runs[0].results.find((item) => item.ruleId === "ACT001");

  assert.equal(sarif.version, "2.1.0");
  assert.equal(sarif.runs[0].properties.repository, report.repository);
  assert.equal(sarif.runs[0].properties.score, report.score);
  assert.equal(Array.isArray(sarif.runs[0].tool.driver.rules), true);
  assert.equal(act001.properties.severity, "high");
  assert.equal(typeof act001.properties.recommendation, "string");
  assert.equal(act001.locations[0].physicalLocation.artifactLocation.uri.length > 0, true);
  assert.equal(act001.locations[0].physicalLocation.region.startLine > 0, true);
});
