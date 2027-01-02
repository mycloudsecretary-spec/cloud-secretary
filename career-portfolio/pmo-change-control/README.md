# Project Delivery Control
**Cloud Secretary | Business Systems Analyst & PMO Portfolio Lab**

A working, self-contained change-management and operations coordination simulation for a fictional warehouse shift-handoff improvement project. It demonstrates turning a business need into an assigned requirement, measurable acceptance criterion, deliverable, dependency, documented implementation and UAT decision. A release-readiness gate evaluates current evidence rather than assuming a project is ready.

## Try it in 60 seconds
Open `index.html` directly in a modern browser (no account, install, API key, network or build required).

1. Inspect the three baseline requirements. REQ-003 is disabled until REQ-002 passes UAT.
2. Click **Pass UAT** on REQ-002, enter a reviewer and fictional acceptance evidence, and confirm. REQ-003 implementation becomes available.
3. Record REQ-003 implementation and pass its UAT. All requirements are accepted, but the gate still says HOLD while a pending change and unresolved high risk exist.
4. Approve CHG-004 with a reviewer and reason. REQ-002 and dependent REQ-003 both return to Planned, their previous UAT evidence is cleared, revisions advance, and the scope change is documented. Repeat implementation and UAT for both.
5. Resolve RSK-005 with a mitigation justification. The gate becomes READY only when all current-revision UAT, scope-change, and high-risk controls pass.
6. Click **Download status report** for a real JSON export of the current project, risks, change decisions, metrics and event history. Refresh to verify local persistence. Use **Reset fictional demo** to restore the initial scenario.

## Role alignment
- **Business systems analyst:** structured business requirement, deliverable mapping, dependencies, acceptance criteria and UAT evidence.
- **PMO / change-management coordinator:** intake, ownership, milestone dates, pending approval review, decision record, downstream revalidation, risks and status reporting.
- **Operations project coordination:** fictional receiving/dispatch exception handoff illustrates transferable warehouse operations and superintendent coordination skills without using any GXO, Google, DataAnnotation, Figma, or real customer records.

## Implementation
Single HTML file, plain CSS and JavaScript in a responsive interface. No runtime dependencies, third-party scripts or external connections. Changes are validated by a small domain model and cloned before mutation. IDs are monotonic within a browser session. A dependency cannot be implemented until predecessor UAT passes. Approved change requests update scope and recursively invalidate affected downstream work; pending changes tied to invalidated scope become stale, requiring explicit retirement. UAT records reviewers, evidence and requirement revision; stale review is rejected. Open high risks, pending/stale changes and incomplete UAT block readiness. Browser local storage retains the fictional snapshot if available. The app falls back to a clean state on invalid/unavailable storage; use the JSON export as a portable status report.

## Tests
Node.js 18+ (no npm dependencies for core and UI wiring):
```sh
npm test
```
This runs 20 domain and 11 functional UI-wiring checks. The latter uses a purpose-built mock DOM, not a rendering browser.

Optional actual browser end-to-end test with Playwright and Chromium:
```sh
npm install
npx playwright install chromium
npm run test:browser
# Or set CHROMIUM_PATH to an installed Chromium executable.
```
The browser suite drives the HTML through real form interactions, change approval, UAT, persistence, actual download/readback, reset and mobile overflow checks. It generates desktop/mobile preview PNGs. On the initial build environment, Playwright was present but its browser binary was absent; see TEST-RESULTS.md for observed verification. Do not claim browser checks passed unless rerun successfully on a usable browser. Offer direct browser demonstration and source after deployment.

## Limitations
All records, names/roles, dates and decisions are illustrative synthetic data. This is a portfolio demonstration, not production operating software, a real employer assessment, an actual system integration, a security/compliance certification or evidence of paid work. Reviewers are typed fictional roles, not authenticated identities. Release readiness is computed and never triggers a deployment or message. Browser storage is not shared, authenticated or secure for real data; it may be blocked or cleared. This app does not support multi-user concurrency, automated actual dates/overdue SLA alerts, external notifications or real WMS/ERP connectors. The report is read-only JSON export, not an import or immutable audit log. Tests validate covered behaviors, not absence of every possible bug.

Built for a portfolio demonstration using AI-assisted development. Candidate should explain, inspect and reproduce the workflow rather than imply unaided authorship or unsupported professional experience.
