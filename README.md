# LKNZMZD DOCUMIND — v0.1.0

Local-first document-to-action assistant for official letters, bills, contracts and insurance correspondence. Designed initially for immigrants, international students and people who struggle with administrative language.

## Run locally

Install Node.js 22 or newer, then:

```sh
npm start
````

Open http://127.0.0.1:8787 and select the synthetic example. No dependencies or API keys are needed. Run `npm test` for the regression suite.

## Implemented

- Browser-local text paste and .txt import (100,000 characters).
- English/German action and deadline cue extraction; ISO, dotted DMY and slash dates with explicit order.
- Original source lines and review flags for ambiguous, invalid, relative and multiple dates.
- Clear/reset, synthetic example and responsive interface. No cloud requests or application persistence.

## Limitations

This is a deterministic prototype, not an AI summarizer or legal adviser. It cannot reliably interpret obligations, negation, context across lines, named-month dates or relative deadline calculations. No PDF, image OCR, translation, accounts, response drafting or hosted service yet. Do not rely on absence of matches. Browser/OS behavior (extensions, screenshots, memory, clipboard) is outside the app's privacy controls. Never commit personal files. No production deployment until security and privacy reviews are complete.

## Roadmap

See [roadmap](docs/ROADMAP.md) and [security model](docs/SECURITY.md). Proposed deployment: docs.lknzmzd.com, after hardening and validation.
