# AGENTS.md

## Project scope

This repository provides a deterministic GitHub Action and CLI for checking baseline open-source repository security hygiene. It is intentionally scoped as a lightweight baseline checker and must not claim to replace CodeQL, Dependabot, secret scanning, manual security review, or a full security audit.

## Important directories

- `bin/`: local CLI entrypoint
- `src/`: scanner, config loading, rules, and report rendering
- `tests/`: automated tests and fixtures
- `docs/`: rules, release notes, and roadmap documentation

## Test commands

- `npm test`

## CLI smoke tests

- `node bin/oss-security-checklist.js scan .`
- `node bin/oss-security-checklist.js scan . --format markdown`
- `node bin/oss-security-checklist.js scan . --format json`
- `node bin/oss-security-checklist.js scan . --format sarif`
- `node bin/oss-security-checklist.js rules`

## Coding conventions

- Keep the scanner deterministic and explainable
- Preserve backward compatibility for existing CLI behavior
- Prefer small, readable modules over clever abstractions
- Keep dependencies minimal and avoid AI-dependent scanning logic

## Security constraints

- Do not auto-fix repository files during scans
- Do not weaken or remove existing detection rules without explicit approval
- Use clear errors for invalid configuration
- Treat ignored rules as justified exceptions that must include a non-empty reason
