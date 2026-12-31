# Cloud Secretary — Missed Call Lab

**Portfolio demonstration · fictional data · no live service**

A portable, dependency-free demonstration of a missed-call intake workflow for a service business. The goal is to turn an unanswered request into an owned, reviewable next step without confusing a draft, approval, simulated release or recorded outcome.

## Run locally

Download `index.html` from this directory and open it in a modern desktop or mobile browser. No account, build step, API key, internet connection or paid services are required. Refresh or reset to start a new sample case. Do not enter real customer information.

## Two-minute walkthrough

1. Select **Routine plumbing callback**. Try **Simulate release** before ownership: it must be blocked.
2. **Accept ownership** and inspect the named staff member and receipt clock.
3. **Staff approves**, then **Simulate release**. Observe the simulated release count increase without any actual outbound message.
4. Record a fictional outcome separately. Editing a draft before release invalidates prior approval and requires reapproval.
5. Select the urgent, missing-location, duplicate or opt-out case and observe the appropriate review/hold condition.

## Demonstrated behavior

- Five fictional case scenarios, named ownership and a receipt-based timeline.
- Separate intake, review, approval, simulated release and outcome.
- Approval tied to the exact draft revision and channel; edits revoke approval.
- Holds for missing details, possible emergency, absent contact permission and duplicate event.
- Duplicate release prevention within the active simulated case.
- Session-only evidence trail, a scenario owner-acceptance metric and a 15-minute demonstration target.

## Verification

The embedded **Run 18 built-in checks** button verifies the workflow core. Initial development checks also passed all 13 simulated DOM interactions, for 31 passing checks in total. These checks were run in a JavaScript runtime with a DOM test double; actual browser rendering and production integration have not been independently validated. No API, CRM, phone, SMS, email, payments or AI backend is configured.

## Production boundaries

This is not a deployed receptionist, real client result, revenue claim, production-grade security control, or live service. A real implementation needs authenticated users, role controls, consent evidence, persistent case identity and deduplication, durable audit records, escalation procedures, verified provider integration and delivery receipts. All cases and roles here are fictional; every counter is simulated local session activity.

No additional software license is granted by this directory.
