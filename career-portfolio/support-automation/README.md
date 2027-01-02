# Relay — Integration Support Lab

A browser-ready portfolio demonstration of **Support Engineer, AI & Automations / Software Implementation Specialist** work: diagnosing failed automated actions, validating structured inputs and outputs, handling synthetic permission and approval gates, preventing duplicate effects, and closing a support case with evidence.

**Open `index.html` directly in a modern browser.** No account, setup, database, API key, build step, network connection, or runtime dependency is needed. The entire simulator and interface live in this file. It also works as a static site from a normal HTTPS host.

> Original fictional portfolio sample. All scenarios, companies, events, authorization controls, receipts, and support actions are simulated. Not affiliated with Figma or any named employer. No claim of prior employment or production experience. No customer data, real credential, outbound communication, agent/LLM inference, or production integration is used.

## Try it in 60 seconds

1. Select **RL-104 — Booking notification delayed**. Reproduce the synthetic HTTP 429 fault.
2. Inspect the structured tool-call envelope. Change `tool` to `send_message`, click Recover, and observe a wrong-tool rejection and unchanged receipt count.
3. Restore the recommended request. Recover; the mock Retry-After clock advances, and the event applies once. Click **Replay same event** twice. Only one receipt exists; two duplicate effects are prevented.
4. Verify. Generate a customer response grounded in the observed mock outcome, approve it, then edit the draft. The previous review is immediately invalidated.
5. Reapprove and resolve. Export the case's JSON evidence and inspect the final status, ledger count, revision, approval, structured output, audit trail, and `send_allowed: false`.
6. Repeat with credential failure, duplicate delivery, and invalid payload to compare recovery paths. Reset restores the four initial cases.

## Role relevance

The sample addresses workflow patterns described in [Figma — Support Engineer, AI & Automations](https://job-boards.greenhouse.io/figma/jobs/5802956004) (role reference, not affiliation): agent-invoked actions, structured request and response debugging, authentication/policy and approval handling, end-to-end reliability, retries, idempotency, and customer support. The scenarios also transfer to implementation and business systems support.

| Scenario | Reproduction | Recovery and verification |
|---|---|---|
| RL-104 | HTTP 429, rate-limit delay | Simulated Retry-After elapsed; one receipt |
| RL-105 | HTTP 401, authorization failure | Simulated authorized credential repair; no real secrets |
| RL-106 | HTTP 409, repeated delivery | Check preexisting receipt and return a no-op |
| RL-107 | HTTP 422, payload validation failure | Simulated verified routing-field correction; one receipt |

## Design

- **Structured boundary:** five exact string fields describe the tool name, event, actor, synthetic approval, and result mode. The fixture policy rejects wrong tool, mismatched event, unapproved actor or missing approval; invalid adapter output cannot reach the ledger.
- **Deterministic recovery:** each fictional scenario has a distinct recommended action. No blind retry on auth/validation errors. Recovery is deliberately not a live HTTP request.
- **Idempotency and state:** an in-memory ledger keyed by each event allows one applied effect. One receipt is preseeded for the repeated-delivery case, so the initial unique-event metric is one. Every deliberate repeat is counted, not applied twice.
- **Review gate:** verification requires exactly one receipt. Draft revisions and approval are bound; editing or rebuilding invalidates approval. No blank draft can be approved. Resolve locks the case and never sends a message.
- **Evidence:** action and rejection timeline, structured adapter result, explicit fictional scope, JSON export. Case state uses browser-local storage; invalid storage is reset and unavailable storage falls back to session-only mode. Reset requires confirmation.
- **Interface:** responsive desktop/phone layouts, native buttons, keyboard focus indications, labeled controls, status announcements, no external asset requests.

## Repeatable tests

Node.js 24 was used for the recorded checks. There are no runtime dependencies.

```sh
node --test test-core.cjs
node test-dom.cjs
```

Recorded result: **23 core test groups passed, 23 DOM-harness checks passed**. See `core-test-receipt.txt` and `dom-test-receipt.txt`. The DOM harness runs actual inline UI event handlers with an intentionally minimal DOM and storage mock, not a browser renderer.

An additional native Chromium integration test is supplied:

```sh
npm install --no-save playwright
npx playwright install chromium
node test-browser.cjs
# Optional: CHROMIUM_PATH=/absolute/path/to/chromium node test-browser.cjs
```

It exercises the local HTML entry point, invalid tool requests, exact receipt counts, editing and approval, actual evidence download, reload persistence, all four tickets, reset confirmation, corrupt storage, error and external-network monitoring, and a phone viewport. The attached test runner could not start native Chromium because the configured system executable pointed to an absent binary; **this end-to-end test is supplied but not recorded as passed here**. The January 2 release was separately opened in desktop Chrome using the released HTML, and the main HTTP 429 recovery, replay, verification, draft review, resolution, and reload-persistence sequence was manually exercised. The public GitHub Pages HTML was retrieved successfully and matched the release bytes. See the [release verification report](../TEST-REPORT.md). The optional automated Chromium suite, all other browser versions, assistive-technology behavior, and physical mobile-device behavior are not claimed as verified.

## Scope / production considerations

This is a functional local simulation, not a production support system and not proof of bug-free behavior. Synthetic actor and approval fields are not real authentication. A production implementation would authenticate users and tools server-side; verify durable tenant-scoped approvals, idempotency keys and payload hashes; enforce retry/backoff and rate limits; encrypt and retain authorized evidence; use durable transactions and observability; build safe customer messaging approval controls; and validate integration contracts against a live test environment. Browser storage is not a secure record store and must not be used for actual credentials or client data. No external send path is implemented. Editable drafts represent staff-created text, not fact-checked generated prose.
