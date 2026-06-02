# OSS Security Checklist Action

A lightweight GitHub Action and CLI for checking essential security hygiene in open-source repositories.

It helps maintainers find common baseline gaps in repository policy and GitHub Actions workflows. The scanner is deterministic, dependency-free at runtime, and designed to provide actionable recommendations instead of claiming to replace a full security audit.

## What it checks

The initial rules cover:

- missing `SECURITY.md`, `LICENSE`, `CONTRIBUTING.md`, and `.github/dependabot.yml`
- third-party actions that are not pinned to a full commit SHA
- missing or overly broad workflow permissions
- dangerous combinations of `pull_request_target` and checkout
- public-facing use of self-hosted runners
- direct interpolation of untrusted GitHub context values into shell commands

See [docs/rules.md](docs/rules.md) for the rule catalog.

## Use as a GitHub Action

```yaml
name: OSS Security Checklist

on:
  pull_request:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

jobs:
  security-checklist:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6 # Pin to a reviewed full commit SHA in production.
      - uses: akira2610/oss-security-checklist-action@v0.1.0
        with:
          fail-on-severity: high
          report-format: markdown
```

For production workflows, pin third-party actions to a reviewed full commit SHA. A version tag is easier for a quick start but is mutable.

## Use locally

```bash
node bin/oss-security-checklist.js scan .
node bin/oss-security-checklist.js scan . --format markdown
node bin/oss-security-checklist.js scan . --format json --output security-checklist-report.json
node bin/oss-security-checklist.js scan . --format sarif --output security-checklist-report.sarif
node bin/oss-security-checklist.js rules
```

## Configuration

You can optionally add `.oss-security-checklist.yml` at the repository root:

```yaml
ignore:
  - rule: REPO003
    reason: Documentation is maintained in a separate repository.
```

Rules listed under `ignore` are excluded from the score and are reported separately. Each ignored rule must include a non-empty `reason`. Invalid config files fail fast with a clear error message.

The config format is intentionally small and deterministic:

- only a top-level `ignore:` key is supported
- each ignored item must define `rule` and `reason`
- ignored findings still appear in reports for auditability

## Example output

```text
OSS Security Checklist
Repository: /path/to/repository
Score: 71 / 100
Findings: 0 critical, 1 high, 2 medium, 0 low
Ignored: 0 critical, 0 high, 0 medium, 0 low

HIGH ACT001 .github/workflows/ci.yml:12
Action is not pinned to a full commit SHA
Severity: high
Recommendation: Pin the action to a reviewed 40-character commit SHA. Keep the release tag as an inline comment for readability.
```

## Report formats

All report formats expose the repository path, score, severity counts, rule ID, severity, file path, line number when available, and recommendation text.

- `console`: human-readable terminal output
- `markdown`: CI summaries and review-friendly reports
- `json`: structured report for scripts and automation
- `sarif`: SARIF 2.1.0 JSON for code scanning integrations and other tooling

## Scope and limitations

This project performs baseline checks only. A passing score does not mean a repository is free from vulnerabilities. Use it alongside code review, dependency scanning, secret scanning, CodeQL, and other security tools.

## Development

```bash
npm test
node bin/oss-security-checklist.js scan tests/fixtures/vulnerable-repo
```

See [docs/roadmap.md](docs/roadmap.md) for the public roadmap.

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md) before opening a pull request.

## License

MIT License. See [LICENSE](LICENSE).
