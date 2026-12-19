# Security and privacy model

DOCUMIND is a static browser application. The local server binds to loopback and serves an exact allowlist from the generated build; non-GET methods, unknown paths and unexpected Host headers are rejected. There are no APIs for uploading files. The browser processes selected bytes with a self-hosted PDF.js worker and does not use external services or application persistence. All extracted text is rendered through textContent. No PDF scripting, attachments, links, forms or visual rendering are exposed.

The CSP permits scripts, worker and required PDF assets only on the same origin. PDF.js assets are copied from a pinned lockfile package, with no runtime CDN. The application does not send document content over the network. A compromised deployment, dependency, browser extension or OS could violate this boundary; CSP and worker isolation are defense-in-depth, not a guarantee of sandboxing.

Import limits: 10 MiB PDF, 50 pages, 100,000 characters, 10,000 lines, 30 seconds elapsed processing after parser initialization. Invalid PDF signatures are rejected; encrypted PDFs are not automatically decrypted. A cancelled or timed-out task is destroyed; stale callbacks are ignored. Empty pages remain in the page map. Limits do not guarantee bounded parser memory for crafted compressed PDFs. Do not treat the tool as a malware-safe PDF viewer.

Clear resets application state; it is not a secure memory wipe. No source document is added to the repository. Use synthetic fixtures only. Do not commit credentials, private PDFs or runtime data.

Before public deployment, verify the exact deployed asset set and security headers, keep dependencies patched and review threat model/privacy disclosures. Future cloud AI or storage must be opt-in with explicit data-transfer disclosures, access controls, retention and deletion. Never automatically send responses or create calendar entries from detected candidates.
