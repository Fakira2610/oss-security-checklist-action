# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

No unreleased changes yet.

## [0.2.0] - 2026-06-02

### Added

- SARIF 2.1.0 report output for the CLI and GitHub Action
- `.oss-security-checklist.yml` support for justified ignored rules
- `AGENTS.md` with project guidance for contributors and coding agents
- public roadmap documentation in `docs/roadmap.md`

### Changed

- report formats now consistently expose repository path, score, severity counts, locations, and recommendations
- ignored findings are reported separately and do not reduce the score
- GitHub Action summaries always use Markdown even when the artifact report format is SARIF

### Tests

- added automated coverage for SARIF output
- added automated coverage for ignored-rule behavior
- added automated coverage for invalid config handling

## [0.1.0]

### Added

- initial repository scaffold
- GitHub Action entrypoint
- local CLI
- baseline repository and workflow security rules
- Markdown, JSON, and console reporters
- test fixtures
