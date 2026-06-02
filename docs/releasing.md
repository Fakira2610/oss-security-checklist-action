# Releasing

## Before a release

1. Run `npm test`.
2. Run `node bin/oss-security-checklist.js scan .`.
3. Run `node bin/oss-security-checklist.js scan . --format markdown`.
4. Run `node bin/oss-security-checklist.js scan . --format json`.
5. Run `node bin/oss-security-checklist.js scan . --format sarif`.
6. Review findings and replace mutable workflow action tags with reviewed full commit SHAs when preparing production workflows.
7. Update `CHANGELOG.md`.
8. Update or finalize draft release notes in `docs/releases/`.
9. Confirm the README examples still match the released version tag.
10. Create and push a Git tag such as `v0.2.0`.
11. Create a GitHub Release using the prepared release notes.

## `v0.2.0` checklist

- [ ] tests are green
- [ ] CLI smoke tests pass for `console`, `markdown`, `json`, and `sarif`
- [ ] changelog is finalized
- [ ] `docs/releases/v0.2.0.md` is reviewed and copied into the GitHub Release body
- [ ] Marketplace listing description still matches the current features
- [ ] release tag and README examples are aligned

## Major tag

After publishing `v1.0.0`, consider maintaining a moving `v1` tag for convenience. Document that users with stricter supply-chain requirements should pin the exact commit SHA.
