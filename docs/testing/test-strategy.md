# Test strategy

Task ARCH-001. The active project is intentionally capped at 20 unit test functions and 10 business API endpoints. The 10 endpoints are: categories, products list/detail, cart read/add/update/delete, order creation, checkout session creation, and Stripe webhook ingestion. Auth and health are supporting infrastructure; Admin, AI Support, order history, cancellation, and password-recovery flows are excluded.

## Test-tool policy

| Layer | Runner/library | Current package policy | Scope |
|---|---|---|---|
| Unit | Jest | `backend/package.json` installs Jest; Vitest is not used | Pure validation, money, state transitions, security helpers and AI citation checks |
| Integration | Jest + Supertest | Jest is the runner and existing Express tests use Supertest for HTTP | Actual Express middleware/routes with deterministic Google, Stripe and AI adapters; PostgreSQL is the target fixture for locking tests |
| System | Playwright | Playwright is the only system-test runner; Cypress is present only as a package-availability comparison and is not executed | Browser journeys across the seven screens |

Unit and integration tests may fail while a feature is incomplete. Record the failure and scenario ID; do not silently skip it. Do not use real Google, Stripe, AI credentials or production data in automated tests.

## Unit scenarios (Jest)

- `UNIT-AUTH-01`: accept valid Google state/nonce and reject replayed, expired or wrong-audience claims.
- `UNIT-CART-01`: aggregate quantities, reject zero/over-limit values, and calculate integer-cent totals without floating-point drift.
- `UNIT-PAY-01`: accept only a test-mode Stripe signature and reject live-mode, mismatched-amount or malformed events.
- `UNIT-AI-01`: return exact safe escalation when evidence is missing; reject draft citations, prompt injection and unsupported output.

Coverage is intentionally incomplete: password/mail compatibility tests and deeper worker branches remain regression coverage, not part of the three-function MVP acceptance count.

## Integration scenarios (Jest + Supertest)

- `INT-CATALOG-01`: search/filter/paginate active products and reject reversed price ranges.
- `INT-ORDER-01`: create an order from a cart, verify address/price snapshots and roll back order plus reservation on a transaction error.
- `INT-STOCK-01`: run concurrent attempts for the final unit and assert at most one reservation succeeds.
- `INT-PAY-01`: create/reuse Checkout with an idempotency key, durably ingest a signed webhook, and settle duplicate events once.
- `INT-AUTH-01`: customer access to admin resources returns 403; logout makes the session unusable immediately.
- `INT-AI-01`: support returns approved citations or safe escalation and never persists a raw transcript.

The integration list does not yet cover every API error, migration restore, provider sandbox behavior or every reconciliation race; those are follow-up scenarios.

## System scenarios (Playwright)

- `SYS-01`: visitor searches, filters, paginates and opens a product at desktop and 360px viewport.
- `SYS-02`: customer signs in with the test Google adapter, adds/updates/removes cart items, validates shipping and creates an order.
- `SYS-03`: customer starts Stripe Checkout, returns after a deterministic signed webhook, and sees actual order status rather than trusting a URL flag.
- `SYS-04`: customer sees only own order history, cancels a pending order, and receives a clear rejection for a paid-order cancellation.
- `SYS-05`: admin edits/archives a product and advances a paid order; a customer cannot reach the admin workflow.
- The former AI-support journey is roadmap coverage and is not part of the active MVP test gate.

These journeys cover primary happy paths and a few security/error paths, not all seven screens, browsers, accessibility rules or payment-provider challenge flows. Run Chromium in CI; use Firefox/WebKit and real Google/Stripe sandbox smoke tests as opt-in release checks.

## Execution and reporting

Backend: `npm run test:unit`, `npm run test:integration`, `npm test`. Frontend: `npm run typecheck`, `npm run build`, `npm run test:e2e`. Report scenario IDs, command, fixture, pass/fail/skipped state and known gaps. High coverage cannot replace auth, ownership, payment-race, AI-isolation and last-unit scenarios.
