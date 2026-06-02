#!/usr/bin/env node
'use strict';

const path = require('node:path');
const { scanRepository, RULES } = require('../src/scanner');
const { renderConsole, renderMarkdown, renderJson, renderSarif, writeReport } = require('../src/reporters');

function usage() {
  console.log(`Usage:
  oss-security-checklist scan [path] [--format console|markdown|json|sarif] [--output file]
  oss-security-checklist rules
`);
}

function readOption(args, name, fallback) {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const args = process.argv.slice(2);
const command = args[0] || 'scan';

if (command === 'rules') {
  for (const rule of RULES) console.log(`${rule.id}\t${rule.severity}\t${rule.title}`);
  process.exit(0);
}

if (command !== 'scan') {
  usage();
  process.exit(1);
}

const target = path.resolve(args[1] && !args[1].startsWith('--') ? args[1] : '.');
const format = readOption(args, '--format', 'console');
const output = readOption(args, '--output', '');
const report = scanRepository(target);

let rendered;
if (format === 'json') rendered = renderJson(report);
else if (format === 'markdown') rendered = renderMarkdown(report);
else if (format === 'sarif') rendered = renderSarif(report);
else rendered = renderConsole(report);

console.log(rendered);
if (output) {
  writeReport(output, rendered);
  console.log(`\nReport written to ${output}`);
}
