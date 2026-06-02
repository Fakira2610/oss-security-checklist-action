"use strict";

const fs = require("node:fs");
const path = require("node:path");

const CONFIG_FILE = ".oss-security-checklist.yml";

function parseConfig(text) {
  const lines = text.split(/\r?\n/);
  let index = 0;
  const config = { ignore: [] };

  while (index < lines.length) {
    const line = lines[index].trim();
    index += 1;
    if (!line || line.startsWith("#")) continue;

    if (line !== "ignore:") {
      throw new Error(
        `Invalid config line ${index}. Only a top-level 'ignore:' key is supported.`,
      );
    }

    while (index < lines.length) {
      const current = lines[index];
      const trimmed = current.trim();

      if (!trimmed || trimmed.startsWith("#")) {
        index += 1;
        continue;
      }

      if (!/^\s*-\s+rule\s*:\s*/.test(current)) break;

      const ruleMatch = current.match(/^\s*-\s+rule\s*:\s*(.*?)\s*$/);
      const rule = ruleMatch ? ruleMatch[1].trim().replace(/^['"]|['"]$/g, "") : "";
      if (!rule) {
        throw new Error(
          `Invalid config entry at line ${index + 1}. 'rule' must not be empty.`,
        );
      }

      const entry = { rule };
      index += 1;
      while (index < lines.length) {
        const candidate = lines[index];
        if (!candidate.trim()) {
          index += 1;
          continue;
        }

        if (/^\s*-\s+rule\s*:\s*/.test(candidate)) break;
        if (!/^\s{2,}/.test(candidate)) break;

        const match = candidate.match(/^\s{2,}(rule|reason)\s*:\s*(.*?)\s*$/);
        if (!match) {
          throw new Error(
            `Invalid config entry at line ${index + 1}. Expected 'rule:' or 'reason:'.`,
          );
        }

        const [, key, rawValue] = match;
        const value = rawValue.trim().replace(/^['"]|['"]$/g, "");
        if (!value) {
          throw new Error(
            `Invalid config entry at line ${index + 1}. '${key}' must not be empty.`,
          );
        }

        entry[key] = value;
        index += 1;
      }

      if (!entry.reason) {
        throw new Error(
          `Invalid ignore entry for rule '${entry.rule}'. 'reason' is required.`,
        );
      }
      config.ignore.push(entry);
    }
  }

  return config;
}

function loadConfig(root) {
  const file = path.join(root, CONFIG_FILE);
  if (!fs.existsSync(file)) return { path: file, ignore: [] };

  const text = fs.readFileSync(file, "utf8");
  try {
    const parsed = parseConfig(text);
    return { path: file, ignore: parsed.ignore };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`Invalid config file ${file}: ${message}`);
  }
}

module.exports = { CONFIG_FILE, loadConfig };
