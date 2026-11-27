# Business requirements

Task ARCH-001. Scope: a right-sized test-mode E-Commerce implementation using React/Vite/Tailwind, Express, PostgreSQL/Prisma, Google login, JWT sessions, one external payment service (Stripe Checkout) and evidence-grounded AI support. The baseline is approximately 20 business logics, 10 API groups and 7 browser screens. This is a proposed build specification. All commercial policies are DRAFT requiring owner approval; no document grants a shipping, refund or tax promise.

SEC-001 makes defense-in-depth security and user privacy mandatory: use the [threat model](../security/threat-model.md), [fifteen measurable security gates](../security/security-requirements.md) and [security testing plan](../security/security-testing-plan.md). ASVS5.0.0 Level2 is the verification target, with applicable privacy requirements determined before real-user collection. Functional completeness does not waive these requirements; no claim of complete security/compliance is made.

Actors: Visitor, Customer, Admin, Google identity provider, Stripe, reconciliation worker, store owner. Admin is an operator-assigned role, not a distinct login method. Visitors browse and ask document questions; customers must authenticate to use a persisted cart or place orders.

## Business functions and acceptance outcomes

| ID | Function | Observable acceptance condition |
|---|---|---|
| BF-01 | Google login and first-login registration | Valid code/state/nonce signs in; verified new subject creates one CUSTOMER; replay or concurrent callback creates no duplicate session/user |
| BF-02 | Session, logout and role authorization | Protected routes require a current session; logout revokes immediately; customer admin calls receive 403 |
| BF-03 | Catalog discovery | Case-insensitive search, category/price filters, stable sorting, pagination and active-product visibility return correct totals |
| BF-04 | Stock visibility | Public availability equals on-hand minus reserved; stock is rechecked transactionally at order creation |
| BF-05 | Cart mutations | Add/update/remove aggregate valid quantities within 99 units and 50 lines with version checks; cart changes do not reserve stock |
| BF-06 | Server totals | Integer-cent arithmetic calculates subtotal, shipping, tax and grand total; client prices are ignored |
| BF-07 | Shipping validation | Required fields and US test-market postal/phone rules are enforced server-side |
| BF-08 | Order snapshot and reservation | Non-empty carts create immutable item/address snapshots and inventory reservations atomically |
| BF-09 | Idempotency and retry safety | Repeating the same logical request replays its result; changed bodies conflict; provider uncertainty is reconciled with the same key |
| BF-10 | External Checkout session | Only an owned payable order creates or reuses one Stripe test Checkout session |
| BF-11 | Payment notification and settlement | Signed Stripe events are durable before acknowledgement; matching paid sessions settle once despite duplicates/reordering |
| BF-12 | Reservation lifecycle | Confirmed unpaid cancellation/expiry releases once; unknown provider outcomes hold stock and enter retry/review |
| BF-13 | Customer order history and cancellation | Customers see only their immutable snapshots; pending orders can be cancelled, paid/shipped orders cannot |
| BF-14 | Admin product management | SKU, category, price, version and reserved-stock floor are validated; archive preserves history |
| BF-15 | Admin order management | Admin advances only PAID->PROCESSING->SHIPPED with an atomic audit trail and cannot fabricate payment |
| BF-16 | Grounded AI support | Answers use approved evidence and server citations; missing/unsafe evidence escalates; no order/payment action tools exist |
| BF-17 | Authentication and API security | Closed schemas, CSRF/Origin checks, rate limits, safe errors and object-level authorization protect API boundaries |
| BF-18 | Database integrity and concurrency | PostgreSQL constraints, serializable retries and durable inbox/outbox prevent overselling or lost payment events |
| BF-19 | Privacy and secret isolation | Card data, credentials and raw chat transcripts are not stored or sent to AI; sensitive logs are redacted |
| BF-20 | Health and operational recovery | Live/ready probes, worker leases and bounded retries expose safe failure without claiming payment success |

## Nonfunctional requirements

Security: HTTPS at deployed boundary, least-privilege DB credentials, strict input validation, parameterized queries, closed app objects, CSRF/Origin protection, rate limits, IDOR prevention, secret/log redaction and JWT algorithm/claim validation. External service failures must not create apparent payment success. Do not store card details.

Reliability: durable event inbox, idempotency records, transaction constraints, leased worker claims and bounded retries; database restart preserves pending work. Restore procedure must be tested before any production release. Worker backlog/oldest event age, stale reservations, payment mismatches, API failures and provider latency must be observable without personal data.

Performance targets are proposed engineering targets requiring measurement: on a documented local fixture of 10,000 products and 20 concurrent users, catalog p95 <500 ms and cart/order reads p95 <500 ms, excluding provider calls; no overselling under 20 concurrent attempts for the last unit. AI timeout 10 seconds and provider request timeout 15 seconds, with safe error UI. These are not customer SLAs.

Accessibility: keyboard-operable seven screens, programmatic form labels, focus management, readable error feedback, responsive 360px and desktop layouts. Do not display success only through color. Test strategy maps requirements to three executable test layers.

## Draft demo assumptions and decisions required

USD, US-form addresses, zero tax/shipping, card-only test Checkout, 30-minute reservation target, no guest cart, no discounts/refunds/returns workflow, no customer role editor, no category editor, no email notifications and no shipment carrier integration. They bound implementation; they do not approve commercial policies. Owner must decide supported geography, tax/shipping calculation, delivery estimates, cancellation/refund/return rules, support channel, legal identity/jurisdiction, data retention and AI provider processing terms. Until approved, all provided knowledge documents remain excluded from production retrieval.
