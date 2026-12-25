# Development progress

## Local prototype · 2026-12-24

Estimated overall delivery is **about 25%**. This is a planning judgment for the full product. It is independent of commit count and does not indicate readiness for public use.

| Workstream | Credit within area | Weighted points | Basis |
| --- | --- | --- | --- |
| Platform and operations | 25% | 3.75 | Locked local toolchains, working API, reversible migrations, and a clean setup check. Deployment, operational controls, and recovery are outstanding. |
| Navigation and catalog | 50% | 7.50 | Connected issue selection, search, related topics, and printable next questions. Missing verified action plans and multi-issue handling. |
| Location | 50% | 7.50 | Dated national names and identifiers work through the API and browser. No municipal resolution, geometry, continuity review, or legal matching. |
| Directory and matching | 12.5% | 2.50 | Partial foundation only. Private submission, withdrawal, and filtering work. The absence of verified programs prevents testing useful local referrals, eligibility, or ranking. |
| Legal information and review | 0% | 0 | Research policies and gap messages do not constitute reviewed legal coverage. |
| Access, privacy, and administration | 25% | 3.75 | Basic keyboard, reflow, retry, anonymous access, and clearing checks pass. Staff controls and manual accessibility and privacy reviews remain open. |

### Delivery evidence

- **Working locally** — R01, R02, R03, R07, R35, and R37 cover independent entry, issue classification, corrections, manual rental location, retries, and anonymous use. The [requirements register](product-requirements.md) identifies partial and outstanding work. See the [test map](traceability.md) for limitations.
- **Data** — The local load produced 56 editorial issue categories in 11 groups. The 2024 [Census comparison](geographic-data.md) matched 51 state-level identities and 3,144 counties and equivalents by name and code. This is a dated development check, without publication sign-off. The directory contains 0 organizations, programs, or review events. No legal jurisdiction has published guidance.
- **Environment** — Tested with Python 3.14, PostgreSQL 17 on a private Unix socket, Node.js 26, and Playwright Chromium on macOS. The database and frontend use the [local development prerequisites](development.md). Docker Compose configuration passed validation. The Docker daemon was unavailable, so Compose startup remains untested.
- **Reproduction** — Installed locked dependencies, applied migrations, downloaded the pinned sources, and loaded a clean database from an archive of the tracked files. A separate local run tested reuse of the snapshot. Alembic detected no pending model differences.
- **Automated checks** — On application revision b5dbe8f, 26 pytest tests, 5 Vitest tests, and 11 Chromium tests passed. Ruff, mypy, TypeScript, ESLint, Prettier, and the production bundle build passed. Starlette warned that its test client integration with httpx is deprecated. Plan a compatible test dependency update.
- **Accessibility** — No findings from the selected axe rules on the initial views at 320 CSS pixels. No horizontal page overflow in the tested enlarged-text views. Keyboard checks cover skip navigation and dialog focus. These checks do not establish WCAG conformance, assistive technology compatibility, or usability.
- **Safety** — No tenant accounts, uploads, legal advice, or individualized eligibility determinations. The national links are separate from the empty local directory. No positive public listing or signed review lifecycle has been tested.

### Recommended next assignment

1. Build the private review workflow around staff permissions, immutable submissions, citation provenance, approval, expiry, and withdrawal. Test concurrent corrections and stale direct links before permitting publication.
2. Confirm reviewer capacity and the [pilot scope](coverage-strategy.md). Research provider reach and legal questions independently. Publish only after the relevant review gates pass.
3. Address municipal ambiguity, release transitions, partial service territories, and stale client data. Extend keyboard, screen reader, privacy, and print checks before any public pilot.
4. Evaluate relevance, eligibility comparisons, and [performance indicators](quality.md) using reviewed inputs when available. Keep production deployment and security review separate from local testing.

## Milestone plan

The starting point is the [relational design](database/model.md) and [acceptance plan](traceability.md). No working product was present at the start. Aim for a locally tested path from county selection and issue discovery to an explicit coverage result. Keep unverified directory records private. Do not release legal guidance during this milestone.

| Workstream | Weight | Evidence needed for full credit |
| --- | --- | --- |
| Platform and operations | 15% | Repeatable setup, migrations, tests, secure deployment, recovery, and monitoring |
| Navigation and catalog (R01–R06, R42) | 15% | Guided and independent use, actionable paths, urgent exits, and overlapping issues |
| Location (R07–R12, R43) | 15% | Reconciled national recognition, reviewed boundaries, and local scope |
| Directory and matching (R13–R24) | 20% | Verified reach, referrals, eligibility, relevant search, and distance |
| Legal information and review (R25–R30) | 20% | Current sourced guidance, qualified approval, and dependable withdrawal |
| Access, privacy, and administration (R31–R41) | 15% | Accessible journeys, failure recovery, data minimization, and safe staff operations |

Score each area from 0 to 1. Allow roughly a quarter for a tested foundation, half for a connected primary workflow, 75% for representative data and exception handling, and full credit after operational validation. Multiply each fraction by its weight. Scores are engineering estimates. Documents, commit totals, and unsupported UI do not earn delivery credit.

## Implementation order

1. Establish local environments, security boundaries, and test infrastructure.
2. Build the catalog, geographic release process, and private directory intake against PostgreSQL.
3. Connect the tenant experience to read-only public data and test failures, recovery, and privacy.
4. Record measured results and remaining risks before another assignment.

See the [roadmap](roadmap.md) for the longer-term research and expansion sequence.

## Next milestone plan

Start from f8eef41 and keep the existing weights. Prioritize the following work in dependency order.

1. Protect new versions, source details, independent decisions, and review cutoffs in PostgreSQL. Retain an audit trail, including withdrawn and superseded records.
2. Connect approved guidance and program versions to public reads with explicit location and topic boundaries. Exercise positive paths only with isolated test inputs.
3. Help tenants resolve ambiguous counties, follow overlapping issues, compare contact routes, and check optional criteria privately.
4. Test stale information, keyboard access, and recovery. Reassess each workstream using the evidence available. Keep real publication contingent on independent human review.

The target is roughly halfway through engineering delivery. Continue to report reviewed geographic, legal, and referral coverage separately.
