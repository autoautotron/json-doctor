#!/usr/bin/env node
'use strict';
const fs = require('fs');
const { doctor } = require('../src/index');

const args = process.argv.slice(2);
const flags = args.filter(a => a.startsWith('-'));
const files = args.filter(a => !a.startsWith('-'));
const wantFix = flags.includes('--fix') || flags.includes('-f');
const quiet = flags.includes('--quiet') || flags.includes('-q');

if (flags.includes('--help') || flags.includes('-h') || files.length === 0) {
  console.log(`json-doctor — diagnose & auto-fix broken JSON

Usage:
  json-doctor <file...>          Diagnose files
  json-doctor --fix <file...>    Fix in place (writes .bak backup)
  cat x.json | json-doctor -     Read from stdin

Fixes: comments, single quotes, unquoted keys, trailing commas, NaN/Infinity/undefined
Exit: 0 = valid, 1 = broken (unfixable)`);
  process.exit(files.length === 0 && !flags.length ? 1 : 0);
}

function processText(text, label) {
  const r = doctor(text);
  if (r.ok && !r.wasBroken) {
    if (!quiet) console.log(`\u2713 ${label}: valid JSON`);
    return { ok: true, fixed: null };
  }
  if (r.ok && r.wasBroken) {
    if (!quiet) console.log(`\u26a0 ${label}: broken (${r.issues.join(', ')}) \u2014 fixable`);
    return { ok: true, fixed: r.fixed };
  }
  console.error(`\u2717 ${label}: unfixable \u2014 ${r.error}`);
  return { ok: false, fixed: null };
}

let allOk = true;
for (const f of files) {
  let text;
  if (f === '-') {
    text = fs.readFileSync(0, 'utf8');
  } else if (fs.existsSync(f)) {
    text = fs.readFileSync(f, 'utf8');
  } else {
    console.error(`\u2717 ${f}: no such file`);
    allOk = false; continue;
  }
  const res = processText(text, f === '-' ? '<stdin>' : f);
  if (!res.ok) allOk = false;
  if (wantFix && res.fixed && f !== '-') {
    fs.writeFileSync(f + '.bak', text);
    fs.writeFileSync(f, res.fixed);
    if (!quiet) console.log(`  \u2192 fixed and wrote ${f} (backup: ${f}.bak)`);
  }
}
process.exit(allOk ? 0 : 1);
