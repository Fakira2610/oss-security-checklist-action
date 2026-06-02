# Rule catalog

| Rule ID | Severity | Check |
| --- | --- | --- |
| `REPO001` | medium | `SECURITY.md` is missing |
| `REPO002` | low | license file is missing |
| `REPO003` | low | `CONTRIBUTING.md` is missing |
| `REPO004` | medium | `.github/dependabot.yml` is missing |
| `ACT001` | high | external action reference is not pinned to a 40-character commit SHA |
| `ACT002` | medium | workflow does not explicitly define `permissions` |
| `ACT003` | high | workflow uses `permissions: write-all` |
| `ACT005` | critical | workflow combines `pull_request_target` and checkout |
| `ACT006` | high | workflow uses a self-hosted runner |
| `INJ001` | high | PR title is directly interpolated into a shell step |
| `INJ002` | high | issue title or body is directly interpolated into a shell step |
| `INJ003` | high | branch-controlled value is directly interpolated into a shell step |

## Severity model

The score starts at 100.

| Severity | Penalty |
| --- | ---: |
| critical | 25 |
| high | 15 |
| medium | 7 |
| low | 2 |

The minimum score is 0. This is a project-defined baseline score, not a security certification.
