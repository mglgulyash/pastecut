#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { cleanPrompt } from './pastecut.js';

const args = process.argv.slice(2);
if (args.includes('--help') || args.includes('-h')) {
  console.log(`PasteCut — shrink prompts, hide secrets, save AI credits.

Usage:
  pastecut [file] [--mode safe|balanced|aggressive] [--out file]
  cat big.txt | pastecut

Cleaned text goes to stdout (or --out). Stats go to stderr.`);
  process.exit(0);
}
const modeIdx = args.indexOf('--mode');
const mode = modeIdx >= 0 ? args[modeIdx + 1] : 'balanced';
if (!['safe', 'balanced', 'aggressive'].includes(mode)) { console.error('Bad --mode'); process.exit(1); }
const outIdx = args.indexOf('--out');
const out = outIdx >= 0 ? args[outIdx + 1] : null;
const file = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--mode' && args[i - 1] !== '--out');
const input = file ? readFileSync(file, 'utf8') : readFileSync(0, 'utf8');
const r = cleanPrompt(input, mode);
if (out) writeFileSync(out, r.text); else process.stdout.write(r.text);
console.error(`PasteCut: ~${r.beforeTokens} -> ~${r.afterTokens} tokens (${r.savedPercent}% saved), ${r.stats.secrets} secret(s) hidden, ${r.stats.duplicateBlocks + r.stats.duplicateLines} duplicate(s) removed.`);
