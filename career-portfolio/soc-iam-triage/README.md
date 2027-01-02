# Sentinel Desk | Defensive SOC + IAM portfolio lab

A functioning, dependency-free browser exercise built as an original portfolio demonstration for entry-level Security Operations Center (SOC), IT security support and Identity & Access Management (IAM) analyst workflows.

**Open `index.html` in your browser.** No installation, account, API keys, servers, backend, or external downloads are needed to use the demonstration. Browser-local persistence is available when storage is permitted (the application reports session-only mode otherwise). All records and timestamps are fictional and deliberately labeled. This is not an employer system, production SIEM, EDR, IAM platform, or evidence of work at a particular employer.

## 60-second recruiter walkthrough

1. Start at the alert queue: six fictional alerts, two High/Critical, four pending access reviews. Open **SOC-102**, the endpoint detection. The priority is a transparent exercise score, not a determination that compromise occurred.
2. Mark the three observed evidence entries reviewed. Read the separately listed unknown: root cause and additional affected hosts are not established.
3. Choose **Incident response lead**, enter a meaningful handoff note, and record escalation. If you attempt to close a High/Critical alert before escalation, the application rejects it. After escalation, use the documented containment receipt and incident owner's closure evidence to record the supported disposition **Contained and handed off**. The open/high queue metrics update.
4. Switch to **IAM review** → **IAM-202**. Examine its administrator request, actual reporting need and Viewer-only owner approval. Review all three items, select **Recommend reduced scope** and document why. Unsupported recommendations are blocked; no access is changed.
5. Open **Audit trail** and export the fictional analyst report. Reload to see retained decisions; reset for a fresh interview demonstration.

A faster alternate path: **SOC-105** (approved maintenance activity), review its three evidence entries and close with **Expected authorized activity**. **SOC-101** deliberately lacks closure evidence, teaching the distinction between escalation and an unsupported compromise claim.

## Working scope

| Capability | What is implemented |
|---|---|
| Queue prioritization | Six fixture alerts, deterministic scores, severity/status/search filters and live dashboard |
| Evidence-based triage | Explicit observed facts and unresolved questions, evidence-review progress, valid status transitions, owner-required escalation |
| Closure | Complete evidence review, documented disposition, note validation, escalation required first for High/Critical |
| IAM | Four synthetic least-privilege cases, requested vs minimum access and owner evidence, recommendation validation |
| Operational documentation | Local timestamped decision audit, safely escaped notes, downloadable Markdown report |
| Persistence | Validated versioned localStorage state, corrupted-save recovery, confirmed reset |
| Interface | Responsive single-file HTML/CSS/JS, labeled controls and keyboard focus indicators |

Severity is an illustrative training rubric: score = 2 × potential impact (1–3) + evidence confidence (1–3) + scope (0–2). Critical ≥11; High ≥8; Medium ≥5; Low otherwise. It is not a recognized incident-scoring standard or live threat assessment. Marking evidence reviewed does not establish a new fact; the observed text comes from the fictional fixture.

## Reproduce testing

Node 18+ is sufficient for tests 1 and 2:

```sh
node test-core.js
node test-wiring.js
```

- **22 core test groups** execute the same pure functions embedded in `index.html`: risk boundaries, idempotence, every allowed IAM decision, denial cases, escalation, partial evidence, invalid notes, invalid saved state, audit limit, escaping and reporting.
- **7 DOM event-adapter scenario groups** execute the *actual* UI script through a minimal event/DOM adapter: generated queue markup, filter behavior, note preservation, invalid closure, actual handler transitions, audit, simulated storage reload, export plumbing and reset. This adapter doesn't provide browser layout or accessibility verification.
- An **11-scenario real Chromium test suite** is included in `test-browser.js`. For a local environment already equipped with Playwright and Chromium, run `node test-browser.js` (set `CHROMIUM_PATH` to a known Chromium executable if needed). For a fresh development environment, install the optional test-only Playwright package and browser with `npm install --no-save playwright` and `npx playwright install chromium`. These installs are unnecessary for the demo itself.

**Verification receipt:** Core and DOM adapter passed on the current Node runtime. The real browser suite was not completed in the build environment: the exposed Chromium launcher and Playwright cache lack their executable. No visual/device, accessibility, security audit, or bug-free guarantee is claimed; reproduce the optional real browser suite where Chromium is present. See `TEST_RESULTS.txt`.

## Boundaries and attribution

This application demonstrates the workflow of a defensive analyst; it does not ingest actual logs, scan or attack systems, call a security provider, send alerts, change directory permissions, or perform remediation. It uses synthetic input only. Local storage and the local audit trail are user-editable and are not authenticated, tamper-proof, shared across devices, or suitable for customer data. Fixed fixture recommendations are exercise constraints, not a general enterprise policy engine. Report notes are local practice data; avoid personal information. Browser support beyond the stated tests is unverified.

Original Cloud Secretary portfolio project; not affiliated with or endorsed by any employer, security vendor, or credential issuer. The author can use this as a work sample, not as evidence of administering a production environment.
