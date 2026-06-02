# Contributing

Thank you for helping improve OSS Security Checklist Action.

## Before opening a pull request

1. Open an issue for large changes.
2. Keep each pull request focused on one improvement.
3. Add or update tests for behavior changes.
4. Run `npm test` locally.
5. Update `docs/rules.md` when adding or changing a rule.
6. Avoid adding runtime dependencies unless there is a clear benefit.

## Adding a rule

Each finding must include:

- a stable rule ID
- severity: `critical`, `high`, `medium`, or `low`
- a clear message
- an actionable recommendation
- a test fixture

## Security reports

Do not report vulnerabilities through a public issue. Follow [SECURITY.md](SECURITY.md).
