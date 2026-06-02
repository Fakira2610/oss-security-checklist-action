"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { loadConfig } = require("./config");
const { RULES, RECOMMENDATIONS } = require("./rules");

const WEIGHTS = { critical: 25, high: 15, medium: 7, low: 2 };
const ruleById = new Map(RULES.map((rule) => [rule.id, rule]));

function existsAny(root, candidates) {
  return candidates.some((candidate) =>
    fs.existsSync(path.join(root, candidate)),
  );
}

function finding(id, file = "", line = 0, evidence = "") {
  const rule = ruleById.get(id);
  return {
    id,
    severity: rule.severity,
    title: rule.title,
    file,
    line,
    evidence,
    recommendation: RECOMMENDATIONS[id],
  };
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const output = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) output.push(...walk(full));
    else output.push(full);
  }
  return output;
}

function isWorkflow(file) {
  return /\.ya?ml$/i.test(file);
}

function relative(root, file) {
  return path.relative(root, file).replaceAll(path.sep, "/");
}

function hasTopLevelPermissions(text) {
  return /^permissions\s*:/m.test(text);
}

function scanWorkflow(root, file) {
  const rel = relative(root, file);
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/);
  const findings = [];

  if (!hasTopLevelPermissions(text)) findings.push(finding("ACT002", rel, 1));
  if (/^permissions\s*:\s*write-all\s*$/m.test(text))
    findings.push(finding("ACT003", rel, 1, "permissions: write-all"));
  if (
    /pull_request_target\s*:/m.test(text) &&
    /uses\s*:\s*actions\/checkout@/m.test(text)
  ) {
    findings.push(
      finding("ACT005", rel, 1, "pull_request_target with actions/checkout"),
    );
  }

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    const uses = line.match(/uses\s*:\s*([^\s#]+)/);
    if (uses) {
      const ref = uses[1];
      const external = !ref.startsWith("./") && !ref.startsWith("docker://");
      const match = ref.match(/@(.+)$/);
      const pinned = Boolean(match && /^[a-f0-9]{40}$/i.test(match[1]));
      if (external && !pinned)
        findings.push(finding("ACT001", rel, lineNumber, line.trim()));
    }
    if (/runs-on\s*:.*self-hosted/i.test(line))
      findings.push(finding("ACT006", rel, lineNumber, line.trim()));
  });

  const runBlocks =
    text.match(/run\s*:\s*(?:\|[+-]?\s*\n(?:\s+.*\n?) +|[^\n]*)/g) || [];
  for (const block of runBlocks) {
    if (/\$\{\{\s*github\.event\.pull_request\.title\s*\}\}/.test(block))
      findings.push(finding("INJ001", rel, 1, block.trim()));
    if (/\$\{\{\s*github\.event\.issue\.(title|body)\s*\}\}/.test(block))
      findings.push(finding("INJ002", rel, 1, block.trim()));
    if (
      /\$\{\{\s*(github\.head_ref|github\.ref_name|github\.event\.pull_request\.head\.ref)\s*\}\}/.test(
        block,
      )
    )
      findings.push(finding("INJ003", rel, 1, block.trim()));
  }

  return findings;
}

function countBySeverity(findings) {
  return findings.reduce(
    (counts, item) => {
      counts[item.severity] += 1;
      return counts;
    },
    { critical: 0, high: 0, medium: 0, low: 0 },
  );
}

function countPenalty(findings) {
  return findings.reduce((sum, item) => sum + WEIGHTS[item.severity], 0);
}

function applyIgnores(findings, ignoreRules) {
  if (!ignoreRules.length) {
    return { findings, ignoredFindings: [] };
  }

  const ignoredFindings = [];
  const activeFindings = [];
  const ignoreMap = new Map(ignoreRules.map((entry) => [entry.rule, entry.reason]));

  for (const item of findings) {
    const reason = ignoreMap.get(item.id);
    if (reason) ignoredFindings.push({ ...item, ignored: true, ignoredReason: reason });
    else activeFindings.push(item);
  }

  return { findings: activeFindings, ignoredFindings };
}

function scanRepository(root, options = {}) {
  const absoluteRoot = path.resolve(root);
  if (!fs.existsSync(absoluteRoot))
    throw new Error(`Repository path does not exist: ${absoluteRoot}`);
  const findings = [];

  if (
    !existsAny(absoluteRoot, [
      "SECURITY.md",
      ".github/SECURITY.md",
      "docs/SECURITY.md",
    ])
  )
    findings.push(finding("REPO001"));
  if (!existsAny(absoluteRoot, ["LICENSE", "LICENSE.md", "LICENSE.txt"]))
    findings.push(finding("REPO002"));
  if (
    !existsAny(absoluteRoot, [
      "CONTRIBUTING.md",
      ".github/CONTRIBUTING.md",
      "docs/CONTRIBUTING.md",
    ])
  )
    findings.push(finding("REPO003"));
  if (
    !existsAny(absoluteRoot, [
      ".github/dependabot.yml",
      ".github/dependabot.yaml",
    ])
  )
    findings.push(finding("REPO004"));

  const workflowDir = path.join(absoluteRoot, ".github", "workflows");
  for (const file of walk(workflowDir).filter(isWorkflow))
    findings.push(...scanWorkflow(absoluteRoot, file));

  const config = options.config || loadConfig(absoluteRoot);
  const { findings: activeFindings, ignoredFindings } = applyIgnores(
    findings,
    config.ignore || [],
  );
  const penalty = countPenalty(activeFindings);
  return {
    repository: absoluteRoot,
    score: Math.max(0, 100 - penalty),
    findings: activeFindings,
    ignoredFindings,
    counts: countBySeverity(activeFindings),
    ignoredCounts: countBySeverity(ignoredFindings),
    config: {
      path: config.path,
      ignore: config.ignore || [],
    },
  };
}

module.exports = { RULES, scanRepository, scanWorkflow };
