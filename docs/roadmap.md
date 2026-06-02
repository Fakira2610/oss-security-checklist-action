# Roadmap

## Current `v0.1.0`

- Deterministic repository hygiene checks for `SECURITY.md`, `LICENSE`, `CONTRIBUTING.md`, and Dependabot configuration
- Deterministic GitHub Actions checks for unpinned actions, missing permissions, `write-all`, `pull_request_target` checkout risk, and self-hosted runners
- Deterministic shell injection checks for pull request, issue, and branch-controlled GitHub context values
- Local CLI with console, Markdown, and JSON report output
- GitHub Action wrapper for CI usage
- Safe and intentionally vulnerable test fixtures with automated tests

## Planned `v0.2.0`

- SARIF 2.1.0 output for integrations that consume structured security findings
- `.oss-security-checklist.yml` configuration with justified ignored rules
- Clearer report structure across console, Markdown, JSON, and SARIF output
- Better contributor guidance for deterministic rule authoring and fixture coverage

## Future Ideas

- `CODEOWNERS` checks for protected review ownership patterns
- GitHub Actions annotation support for inline workflow feedback
- Expanded supply-chain checks for release hygiene, provenance signals, and dependency update posture
- Additional repository policy checks that remain deterministic and easy to reason about
- More fixture scenarios for edge cases and regression coverage
