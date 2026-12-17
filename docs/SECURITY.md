# Security and privacy model

v0.1 is a single-user loopback-only static application. The server serves an exact route allowlist and rejects other hosts and methods. Analysis runs in the browser; the app makes no network requests for document content, uses no local storage and sends no telemetry. Text is rendered using textContent. Do not expose this service through a reverse proxy or shared host. No authentication is implemented.

Document text is untrusted. Do not execute embedded instructions. Future AI providers must be opt-in, disclose data transfers, and separate instructions from document content. Future OCR and PDF extraction require limits, sandboxing and resource controls. Browser memory, extensions and operating-system artifacts are outside this threat model. The Clear button resets application state; it is not a secure memory wipe.

Before hosting: require authentication, tenant isolation, encryption, safe file handling, quotas, deletion and retention policies, dependency review, backup design and abuse controls. Use only synthetic fixtures in public repositories.
