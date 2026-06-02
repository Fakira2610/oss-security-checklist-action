# GitHub repository setup

## Repository name

`oss-security-checklist-action`

## Description

A lightweight GitHub Action and CLI for checking essential security hygiene in open-source repositories.

## Website

Leave blank initially. Add a documentation site later if the project grows.

## Topics

`github-actions`, `security`, `oss`, `devsecops`, `supply-chain-security`, `security-checklist`, `maintainer-tools`, `nodejs`, `sarif`, `code-quality`

## Recommended GitHub settings

1. Create a **public** repository named `oss-security-checklist-action`.
2. Upload all files from this scaffold.
3. Set the default branch to `main`.
4. Enable Issues and Discussions.
5. Enable Dependabot alerts and Dependabot security updates in repository settings.
6. Enable private vulnerability reporting if available.
7. Replace tag-based references in `.github/workflows/ci.yml` with reviewed full commit SHAs before the first stable release.
8. Create release `v0.1.0` after CI passes.

## First commands

```bash
git init
git add .
git commit -m "feat: initial OSS security checklist action"
git branch -M main
git remote add origin git@github.com:akira2610/oss-security-checklist-action.git
git push -u origin main
```
