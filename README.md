# PasteCut

**Shrink prompts. Hide secrets. Save AI credits.**

For normal people, not just coders: paste any huge text, log, or chat export — no install, no code repo needed. PasteCut removes duplicates and junk, hides common secret patterns (API keys, tokens, passwords, private keys), and shows how many tokens you saved before you paste it into ChatGPT, Codex, Claude, or Gemini.

Everything runs **locally in your browser or terminal**. Nothing is uploaded. No account. No tracking.

## Try it

**Live demo: https://mglgulyash.github.io/pastecut/** — open it, click **Try sample**, done. No install.

Or run it locally through a server (ES modules need http):

```bash
npm start
# open http://localhost:8000
```

Click **Try sample** to see duplicate removal and secret hiding in action.

## CLI

```bash
cat big-log.txt | node src/cli.js > clean.txt
node src/cli.js big-log.txt --mode aggressive --out clean.txt
```

Stats print to stderr, clean text to stdout, so it pipes cleanly.

## Modes

- **Safe** — hide secrets only, change nothing else
- **Balanced** — secrets + duplicate blocks/lines + blank-line cleanup (default)
- **Aggressive** — balanced + collapse extra spaces, drop empty comment lines

## Honest limits

- Token counts are **estimates**, not exact billing numbers.
- Secret hiding catches common patterns. It is **not a guarantee**. Always check the clean text, and never paste real passwords into AI.
- Deduplication only removes long repeated blocks/lines, so normal repeated code (`}`, `return`) is kept.

## Tests

```bash
npm test
```

## Roadmap

- [ ] ChatGPT / Claude chat-export cleaner
- [ ] Per-model token estimates (GPT, Claude, Gemini)
- [ ] Browser extension: clean before you hit send
- [ ] Folder mode: pack a project, skip junk files, hide secrets

## License

MIT — free to use, copy, and improve.
