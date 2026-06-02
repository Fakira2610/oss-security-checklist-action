"use strict";

const RULES = [
  { id: "REPO001", severity: "medium", title: "Missing security policy" },
  { id: "REPO002", severity: "low", title: "Missing license" },
  { id: "REPO003", severity: "low", title: "Missing contributing guide" },
  {
    id: "REPO004",
    severity: "medium",
    title: "Missing Dependabot configuration",
  },
  {
    id: "ACT001",
    severity: "high",
    title: "Action is not pinned to a full commit SHA",
  },
  {
    id: "ACT002",
    severity: "medium",
    title: "Workflow permissions are not explicitly restricted",
  },
  {
    id: "ACT003",
    severity: "high",
    title: "Workflow uses write-all permissions",
  },
  {
    id: "ACT005",
    severity: "critical",
    title: "pull_request_target workflow checks out code",
  },
  {
    id: "ACT006",
    severity: "high",
    title: "Workflow uses a self-hosted runner",
  },
  {
    id: "INJ001",
    severity: "high",
    title: "Pull request title is interpolated into a shell step",
  },
  {
    id: "INJ002",
    severity: "high",
    title: "Issue-controlled input is interpolated into a shell step",
  },
  {
    id: "INJ003",
    severity: "high",
    title: "Branch-controlled input is interpolated into a shell step",
  },
];

const RECOMMENDATIONS = {
  REPO001: "Add SECURITY.md with a private vulnerability reporting process.",
  REPO002:
    "Add an open-source license such as MIT, Apache-2.0, or another license appropriate for the project.",
  REPO003:
    "Add CONTRIBUTING.md with setup, testing, and pull request guidance.",
  REPO004:
    "Add .github/dependabot.yml to keep supported dependencies and GitHub Actions references updated.",
  ACT001:
    "Pin the action to a reviewed 40-character commit SHA. Keep the release tag as an inline comment for readability.",
  ACT002:
    "Add an explicit top-level permissions block, usually starting with contents: read.",
  ACT003:
    "Replace write-all with the minimum permissions required by each job.",
  ACT005:
    "Do not check out or execute untrusted pull request code in a pull_request_target workflow.",
  ACT006:
    "Avoid self-hosted runners for workflows that may execute untrusted code from public contributions.",
  INJ001:
    "Pass the value through an environment variable and quote it safely instead of interpolating it directly into run.",
  INJ002:
    "Treat issue-controlled context values as untrusted. Pass them through an environment variable and quote them safely.",
  INJ003:
    "Treat branch-controlled context values as untrusted. Pass them through an environment variable and quote them safely.",
};

module.exports = { RULES, RECOMMENDATIONS };
