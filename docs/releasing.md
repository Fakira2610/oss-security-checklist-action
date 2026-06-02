# Releasing

## Before the first release

1. Run `npm test`.
2. Run `node bin/oss-security-checklist.js scan .`.
3. Review findings and replace mutable workflow action tags with reviewed full commit SHAs.
4. Update `CHANGELOG.md`.
5. Create and push a Git tag such as `v0.1.0`.
6. Create a GitHub Release with a short changelog.

## Major tag

After publishing `v1.0.0`, consider maintaining a moving `v1` tag for convenience. Document that users with stricter supply-chain requirements should pin the exact commit SHA.
