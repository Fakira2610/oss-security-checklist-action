"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const { scanRepository } = require("../src/scanner");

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
    "ACT002",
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
