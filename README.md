# LKNZMZD DOCUMIND — v0.2.1

A local-first document-to-action review tool for official letters, invoices, contracts and insurance correspondence. It identifies **candidates** and their source passages; it does not determine legal obligations.

## Start locally

Install Node.js 22.13+ (Node.js 24 LTS recommended), then:

```sh
npm ci
npm start
```

Open http://127.0.0.1:8787. The local server binds only to loopback and serves static assets. The browser reads the selected file and sends no document content to the server.

## What is new

- Import text-based, multi-page PDF files via a pinned, self-hosted PDF.js worker, with page-local text extraction.
- Navigate extracted pages and jump from each finding to its highlighted source line. Text preview is not a visual reproduction of the PDF.
- Classification candidates (payment, insurance, employment, housing, administrative) include the triggering source passage.
- Blank or scanned pages are flagged for manual review; encrypted, malformed, oversized and excessive-page documents are rejected.
- Cancel or clear an import; document content and results live only in browser application memory.
- Original paste/TXT support, German/English rules, date order controls, date ambiguity and relative-time review remain available.
- Static build with local dependency assets and restrictive headers; no API keys or CDN dependency at runtime.

Limits: PDF 10 MiB / 50 pages, TXT 400 KB / UTF-8, 100,000 extracted characters and 10,000 lines; PDF parsing deadline 30 seconds after the worker starts. Limits reduce resource abuse but cannot guarantee protection from all malicious files.

## Verification

```sh
npm test
npx playwright install chromium
npm run test:browser
```

Browser tests create synthetic PDFs in memory and cover import, source navigation, blank pages, limits, data clearing, text input, responsive layout and absence of external requests/uploads. Set CHROMIUM_PATH to an installed compatible Chromium executable if needed.

## Static deployment

`npm run build` generates `dist/` containing the application, PDF.js assets and `_headers`. For a Cloudflare Pages **preview** later, connect this repository, select main, use build command `npm run build`, output directory `dist`, and Node.js 24. No server, API key or uploaded documents are needed for the static build. This repository does not provision a Cloudflare project or DNS. Verify the served security headers and test the deployed preview before using personal documents.

## Limitations

This remains a deterministic prototype. It cannot reliably interpret negation, context across lines/pages, named-month dates, relative deadlines or complex multi-column reading order. Scanned or image-only PDFs require OCR, which is not yet implemented. Some PDFs have incomplete or incorrect embedded text; compare results to the original. No translation, AI explanation, visual PDF rendering, authentication, accounts or persistence. Browser/OS behavior (extensions, screenshots, memory, clipboard) is outside the app's privacy controls. Never commit personal files.

See [roadmap](docs/ROADMAP.md) and [security model](docs/SECURITY.md).

## v0.2.1 — manual transcription bridge

JPG/PNG images can be opened locally (5 MiB maximum, signature checked), viewed, and manually transcribed into the page correction editor. PDF extracted text can also be corrected page by page. Corrections are in-memory only, preserve page provenance, and require explicit re-analysis. **This is not OCR**: automated scanned-document recognition and confidence scoring remain planned for v0.3.0. Image preview is not a security sandbox; use trusted files and keep browser patched.
