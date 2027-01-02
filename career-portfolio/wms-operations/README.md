# Warehouse Control Desk

A dependency-free, interactive portfolio demonstration of inventory controls and exception workflows for a **WMS/ERP Analyst, Business Systems Analyst, or logistics/data-center operations technologist**. It reflects operations concepts such as inbound receipts, staging, putaway, order allocation, dispatch, inventory counts, exception resolution and auditability. Every location, item, order and quantity is invented. This is not employer data, an implementation of Blue Yonder/JDA, a vendor integration or proof of production system experience.

## Try it in 60 seconds

Open **`index.html`** directly in a modern browser, or serve the repository root with any static host. No API key, npm install, sign-in or backend is required for the demo. For consistent browser storage behavior, an optional local HTTP server can be started with `python -m http.server 8000` from the repo folder and opening `http://localhost:8000`.

1. Click **Receive stock** using preset PO-4101, 12 units, scan SCAN-R001. Dashboard changes from **55 to 67 on-hand**, 12 staged.
2. Click the same button again. The scan replay is ignored; totals stay the same. Change quantity with the same scan ID and retry to see a conflict rejected.
3. Click **Confirm putaway** (PO-4101, A-01, 12). Staging returns to zero and NET-100 availability in A-01 becomes 30.
4. Click **Reserve full order** (SO-8201, A-01). Eight units reserve; total on-hand stays 67.
5. Click **Post count** (NET-100, A-01, preset physical count 15). A discrepancy holds the position and ready-to-dispatch count drops to zero. Try dispatching now; it is blocked.
6. Enter a fictional supervisor explanation such as “Verified independent recount” and click **Approve adjustment (demo)**. The held count adjusts only unreserved units, restores dispatch readiness and records the reason. Total becomes 52.
7. Click **Confirm dispatch** (SO-8201). Total becomes 44. Replay does not ship again. Reload, inspect the audit, or export audit JSON.

For a normal no-exception workflow, simply complete steps 1, 3, 4 and 7. To perform a *different* transaction, provide a new unique scan ID rather than replaying the preset one. Reset clears the browser-local event log and restores seed data.

## Why the controls matter

| Daily work | Demonstrated control |
|---|---|
| Receiving | Compare against remaining expected quantity, record a distinct staging balance. |
| Putaway | Prevent movement of more than staged; hold mismatched destination positions. |
| Allocation | Reserve from a real storage position; block oversell and duplicate order allocation. |
| Dispatch | Require prior reservation; reject duplicate release; block held positions. |
| Cycle count | Compare physical count to system available plus reserved; open hold on mismatch. |
| Reconciliation | Explicit fictional approval reason, counted quantity cannot erase already reserved units. |
| Audit / reporting | Event ID idempotency, atomic state validation before commit, conservation check, event replay, downloadable JSON evidence. |

The pure JS engine is embedded in the HTML. On each accepted transaction it builds a candidate state, checks stock/receipt/reservation invariants and stock conservation (seed + accepted receipts − dispatches + approved adjustments), and only then persists the event history. Browser storage failures leave the visible prior state unchanged. On load, the event log is replayed and validated. A corrupt log blocks further transactions until the user resets. A detected stale tab is blocked pending reload. Replaying the same normalized event ID/data does not mutate inventory; a mismatched payload is rejected.

## Run the verification suite

Node.js 20+ (no npm packages for core + DOM wiring):

```sh
node --test test-core.cjs test-dom.cjs
```

- **18 core test groups**: stock conservation, receiving and putaway boundaries, replay/conflict, allocation and dispatch, count holds, reconciliation, invalid inputs, replay reconstruction, audit, bounded log.
- **5 DOM wiring test groups**: executes actual embedded app scripts using a minimal DOM/storage double, UI event wiring and metric changes, reloading, storage write failure, stale tab protection, corrupt log reset and export trigger. This is not a real browser render.
- Actual browser test script is provided for a system with Chromium and Playwright: install Playwright if needed, install its Chromium binary (`npx playwright install chromium`), then run `node test-browser.cjs`. Set `CHROMIUM_PATH` if using your own installed Chromium. Browser test exercises desktop and mobile viewport, real download, persisted reload, controls and runtime errors. The Jan 2 cloud test environment had the Playwright library but no installed Chromium binary, so actual browser test could not be executed there. Do not conflate DOM double with Chromium verification. No package download or spend was performed.

See `test.receipt.txt` for independently reproducible test execution output.

## Scope and limits

This is a static fictional workflow simulator, not a commercial warehouse management system. It models one SKU per purchase/sales order, full-order single-bin allocation, a bounded local audit of 500 events, and quantity-based stock rather than serial/lot identity. It uses browser localStorage, not server transactions; stale-tab checks reduce accidental overwrite but do not guarantee atomic cross-tab concurrency. Browser storage is not authenticated or tamperproof; no true access control, real supervisor identity, network calls, barcode device connection, ERP synchronization, live inventory or actual shipments are performed. An enterprise implementation would require real identity/roles, database concurrency, authenticated source data, integration reconciliation, observability, and additional tests. Never enter private operational records.

The design is intended to demonstrate familiarity with standard operational work and software implementation principles. It does not imply work for, endorsement by, or integration with any named employer or software vendor.
