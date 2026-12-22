// PasteCut core — runs in browser and Node. No dependencies, no network.
const SECRET_PATTERNS = [
  // Database / broker connection strings: keep scheme, user and host, hide the password.
  [/\b((?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis|amqp|mssql|sqlserver):\/\/[^\s:\/@]+:)[^\s@\/]+(@)/gi, '$1[REDACTED]$2'],
  // JWTs: base64url header (starts eyJ) + payload + signature.
  [/\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, '[REDACTED_JWT]'],
  [/\bsk-(?:proj-)?[A-Za-z0-9_-]{16,}\b/g, '[REDACTED_API_KEY]'],
  [/\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g, '[REDACTED_GITHUB_TOKEN]'],
  [/\bAKIA[0-9A-Z]{16}\b/g, '[REDACTED_AWS_KEY]'],
  [/\bxox[baprs]-[A-Za-z0-9-]{10,}\b/g, '[REDACTED_SLACK_TOKEN]'],
  [/\bAIza[0-9A-Za-z_-]{20,}\b/g, '[REDACTED_GOOGLE_KEY]'],
  [/\bBearer\s+[A-Za-z0-9._-]{16,}\b/gi, 'Bearer [REDACTED_TOKEN]'],
  [/((?:api[_-]?key|secret|token|password|passwd|pwd)\s*[:=]\s*)["']?[^\s"']{4,}["']?/gi, '$1[REDACTED]'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g, '[REDACTED_PRIVATE_KEY]'],
];

export function estimateTokens(text) {
  if (!text) return 0;
  // Rough English/code estimate. Honest label in UI: estimate, not exact billing.
  const words = (text.match(/\S+/g) || []).length;
  return Math.max(1, Math.round(Math.max(text.length / 4, words * 1.3)));
}

export function redactSecrets(text) {
  let out = text, count = 0;
  for (const [re, rep] of SECRET_PATTERNS) {
    out = out.replace(re, (...a) => { count++; return rep.replace(/\$(\d)/g, (_, n) => a[Number(n)] || ''); });
  }
  return { text: out, count };
}

function dedupeBlocks(text) {
  const blocks = text.split(/\n{2,}/);
  const seen = new Set(); const kept = []; let removed = 0;
  for (const b of blocks) {
    const key = b.trim().toLowerCase().replace(/\s+/g, ' ');
    if (key.length > 40 && seen.has(key)) { removed++; continue; }
    if (key.length > 40) seen.add(key);
    kept.push(b);
  }
  return { text: kept.join('\n\n'), removed };
}

function dedupeLines(text) {
  const seen = new Set(); const kept = []; let removed = 0;
  for (const line of text.split('\n')) {
    const key = line.trim().toLowerCase();
    // Only dedupe long lines; short lines like "}" or "return" repeat legitimately in code.
    if (key.length > 60 && seen.has(key)) { removed++; continue; }
    if (key.length > 60) seen.add(key);
    kept.push(line);
  }
  return { text: kept.join('\n'), removed };
}

export function cleanPrompt(input, mode = 'balanced') {
  const original = String(input || '');
  let text = original.replace(/\r\n?/g, '\n');
  const stats = { secrets: 0, duplicateBlocks: 0, duplicateLines: 0 };

  const r = redactSecrets(text); text = r.text; stats.secrets = r.count;

  if (mode !== 'safe') {
    const b = dedupeBlocks(text); text = b.text; stats.duplicateBlocks = b.removed;
    const l = dedupeLines(text); text = l.text; stats.duplicateLines = l.removed;
    text = text.split('\n').map(s => s.replace(/[ \t]+$/g, '')).join('\n');
    text = text.replace(/\n{3,}/g, '\n\n');
  }
  if (mode === 'aggressive') {
    // Collapse runs of spaces outside leading indentation, drop empty comment-only lines.
    text = text.split('\n')
      .filter(s => !/^\s*(\/\/|#|\/\*+|\*+\/)\s*$/.test(s))
      .map(s => s.replace(/^(\s*)/, '$1').replace(/(\S)[ \t]{2,}/g, '$1 '))
      .join('\n');
  }
  text = text.trim() + (text.trim() ? '\n' : '');
  const before = estimateTokens(original), after = estimateTokens(text);
  return {
    text, mode, stats,
    beforeTokens: before, afterTokens: after,
    savedTokens: Math.max(0, before - after),
    savedPercent: before ? Math.round(Math.max(0, before - after) / before * 100) : 0,
    beforeChars: original.length, afterChars: text.length,
  };
}
