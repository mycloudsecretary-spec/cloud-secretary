# Test results

Observed January 2, 2027. Node v24.24.0. Synthetic test data only.

## Core and mock DOM wiring
Command: npm test
~~~text

> project-delivery-control@1.0.0 test
> node test-core.js && node test-ui.js

PASS baseline schema and metrics
PASS dependent implementation gate
PASS unimplemented UAT fails closed
PASS passing requirement allows downstream
PASS UAT without evidence rejected
PASS failed UAT requires rework
PASS scope change invalidates accepted target and descendant UAT
PASS stale UAT review cannot pass new revision
PASS reject change preserves scope and status
PASS duplicate change submission rejected
PASS same criterion does not create a change
PASS descendant pending change becomes stale and needs retirement
PASS high risk requires mitigation evidence
PASS ready only after all UAT, decision, high risk cleared
PASS requirement validation and unique sequence
PASS corrupt snapshots and cycles fail validation
PASS updates immutable; invalid writes do not mutate state
PASS seed reset is deterministic
PASS malformed risk rejected
PASS open high risk reopens gate
20 core checks passed
PASS first render, metrics, progress and gate
PASS disabled dependent action
PASS pass UAT review button -> decision form -> save
PASS dependent implementation then UAT
PASS change approval invalidates workflow and visible readiness
PASS UI intake submission persist and safe text content
PASS keyboard tab behavior
PASS change action via UI form updates metric
PASS risk form and risk resolution persist
PASS export event produces parseable fictional report
PASS reset canceled then confirmed
11 UI wiring checks passed (mock DOM; no browser layout verification)
~~~

## Real Chromium browser
Browser end-to-end script provided but not executed successfully: installed Playwright attempted /usr/bin/chromium; the wrapper pointed to /usr/lib/chromium/chromium, which was not present. No real visual layout, downloaded file, or browser interaction claimed from this run. Browser test has a portable Playwright default and CHROMIUM_PATH override.
