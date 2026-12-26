# Development progress

## Search and recovery on unreliable connections

At 056519c, the site can search the included issue catalog and display preparation questions while the issue API is slow or unavailable. A delayed-response test starts the search before releasing the API request. It checks the result count, retained phrase, keyboard focus, and transition to the plan. The earlier intermittent WebKit failure was not conclusively attributed to a specific browser event.

- The catalog comparison and release checks passed with 112 backend tests. The frontend passed 159 unit tests and 117 Chromium scenarios. The compiled preview passed 25 selected scenarios in each of Chromium, Firefox, and WebKit. These overlap with the Chromium suite. The Starlette test client warning remains.
- Reconnection retries failed public reads and rechecks open guidance and referrals. Browser tests simulate the online event and delayed responses. A refresh interrupts pending print checks. On the running loopback preview, 7 targeted WebKit checks passed.
- The work covers an already loaded page. First visits still need connectivity. Test with tenants, assistive technology, and intermittent mobile service before relying on these behaviors in a public pilot.
- The local report still returned 0 approved explanations and 0 published services. The weighted estimate remains about 60%. Qualified review of pilot material and provider contact routes remains the priority.

## County restrictions, evidence alerts, and accessible selections

At 989fb36, local validation passed 110 backend tests, 158 frontend unit tests, 110 Chromium scenarios, and 54 overlapping checks on the compiled site across Chromium, Firefox, and WebKit. Formatting, linting, type checks, schema drift detection, and compilation passed. The Starlette test client deprecation warning remains. An initial WebKit search returned the unfiltered list during startup. After waiting for the catalog and checking the exact result count, 5 repeats passed. See the later delayed-response checks above.

- The directory supports verified place and county intersections. Restricted matches require both selections. The coverage report separates them from whole-area counts. No territory or provider has been verified through this change.
- The private audit identifies the affected citation and version for stale, missing, failed, changed, and expired evidence. Publishers must still investigate changes and approve revisions.
- Enlarged selection checks cover 4 interface languages at 320 CSS pixels with 200% text and increased spacing. Independent screen reader, translation, and tenant evaluations remain outstanding.
- A fresh report for the 2024 edition returned 51 state-level areas, 3,144 counties and equivalents, 19,479 places, 0 approved explanations, and 0 published services. The weighted estimate remains about 60%. Prioritize qualified review of the pilot sources and contact routes, then evaluate the resulting referrals with independently judged queries.

## Local release preparation

Use [local release operations](local-release.md) for setup, API routes, and monitoring. The [tenant guide](tenant-guide.md) covers private downloads, optional checklists, and service comparisons. The [evidence map](traceability.md) links changes to requirements. This branch is a local development candidate.

- The 2024 coverage report returned 51 state-level areas, 3,144 county equivalents and counties, 19,479 places, 0 published services, and 0 approved guidance records. All 51 research packets matched their archived HUD pages. The 123 selected URLs require direct review.
- The 4 interface languages include document checklists for 56 topics. The guide adds 10 short language orientations, 11 English worksheets, a glossary, and privacy instructions. Independent language review remains open.
- At 4345f7a, 102 backend tests, 158 Vitest tests, and 105 Chromium tests passed. The Starlette test client deprecation warning remains. A mobile focus assertion failed during an earlier development reload. It passed 5 consecutive repeats and the full rerun.
- The compiled preview passed 18 journey, privacy, and source checks each in Chromium, Firefox, and WebKit. These overlap with the full Chromium suite. The isolated macOS profile fixed Firefox startup. Manual keyboard and screen reader evaluation remains open.
- Formatting, linting, type checks, schema drift detection, and compilation passed. With 4 concurrent workers and 20 requests per route during local browser testing, p95 times were 10.1 ms for issues, 128.4 ms for locations, 9.2 ms for the empty directory, 10.8 ms for empty guidance, 6.9 ms for sources, 411.0 ms for postal suggestions, and 278.9 ms for municipalities. Populated service performance and hosted latency remain unknown.
- A fresh PostgreSQL 17 Compose instance loaded the catalog and geographic data. A custom archive restored into a new database and passed migration, issue, active release, and postal presence checks. The temporary database, volume, and archive were removed. This rehearsal did not exercise live editorial history, production roles, or disaster recovery at a host.
- The [pilot report](local-release.md) found no published services or approved guidance for I17 in New Jersey or Essex County. The [review desk](review-desk.md) now compares restricted revisions. The [search evaluation](quality.md) needs independent judgments before reporting relevance. Hosted CI, licensing, and deployment remain open.

The prior weighted estimate remains about 60% pending independent evaluation. Prioritize qualified pilot review and provider verification, independent accessibility and translation checks, testing with tenants, monitored updates, and recovery drills. Full municipal boundary history, subcounty boundaries beyond confirmed place intersections, and independently assessed ranking remain open.


## Multilingual preparation

All 56 rental issues have preparation notes and questions for an adviser in English, Spanish, French, and Simplified Chinese. Category prompts remain a fallback for new topics. Some descriptions, external publications, and provider details remain in English.

At a64aad1, 92 backend tests, 77 frontend unit tests, and 98 Chromium tests passed. Formatting, linting, type checks, schema drift detection, and the production build passed. The existing Starlette test client warning remains. The [browser checks](../web/e2e/language.spec.ts) compare the displayed questions and prompts with the catalog across 168 translated plans. These checks establish rendering coverage. Independent language review and testing with tenants remain open.

The weighted estimate remains about 60%. There are no approved local explanations or verified listings. The next release depends on qualified review of the pilot content, service verification, and a maintained deployment.

## Search and multi-issue plans

The issue library now searches everyday Spanish, French, and Simplified Chinese phrases across the catalog. An exact alias ranks above a partial title or description within its group. The group with the highest ranked match appears first. Tenants can add issues from the library, jump between questions, and return to their plan from the directory. See the [acceptance checks](traceability.md).

The directory supports phone and in-person filters when reviewed listings exist. Changes to a plan or referral result set cancel pending print checks. Partial guidance identifies missing levels of coverage. [Source monitoring](source-monitoring.md) flags gaps between HUD publication batches and excludes future observations from comparisons.

At revision 7ec7948, 92 backend tests, 76 frontend unit tests, and 95 Chromium tests passed locally. Formatting, linting, type checks, schema drift detection, and the production build passed. The existing Starlette warning remains. Directory and guidance checks use isolated fixtures. Independent language review, referral ranking evaluation, qualified editorial approval, and deployment remain open. The estimate remains about 60%.

## Location search and source monitoring · 2026-12-25

Tenants can enter a ZIP+4 code, correct their ZIP without downloading the index again, or page through a city or county search. A complete ZIP triggers the first postal index request. Among otherwise equally relevant referrals, an explicitly selected county ranks ahead of a matching city, which ranks ahead of a statewide service. The directory still requires confirmed geographic reach. See the [tenant guide](tenant-guide.md).

Spanish, French, and Simplified Chinese now include issue-specific preparation for returning a deposit, disputing deductions, heating failures, and water interruptions. At this stage, other issues used category prompts. Independent language review remains open.

The geographic importer promotes verified downloads atomically and rejects responses that exceed its size limit. [Monitoring reports](source-monitoring.md) respect the report cutoff when reading source observations, offer JSON output, and distinguish database failures from findings. These changes add no reviewed legal explanations or verified programs.

The local checks passed 72 frontend unit tests and 81 Chromium tests at revision 28a8175, including place pagination, postal privacy, and multi-county city selection. The backend suite passed 90 tests at a36c875 with the existing Starlette warning. Type checking, linting, schema drift detection, formatting checks, and the production build passed during this work. The weighted estimate remains about 60%. Independent content review, provider verification, deployment, and accessibility testing with tenants remain priorities.

## Accessible navigation · 2026-12-25

The [tenant guide](tenant-guide.md) covers the new controls. The prior overall estimate remains about 60%. The updates deepen existing navigation, geography, and accessibility requirements. No new legal or provider coverage is claimed.

- **Location** — The postal loader returned 33,642 distinct Census ZIP areas with suggestions on both initial import and replay. The [geographic notes](geographic-data.md) explain why postal suggestions require confirmation. A city or county name and state abbreviation can narrow manual choices.
- **Language** — English, Spanish, French, and Simplified Chinese cover navigation, the 56 topic titles, search examples, urgent contacts, preparation tools, and printable instructions. At this stage, the additional languages used category-level preparation prompts. Some detailed topic descriptions and publisher or provider text remain in English. No independent translation review has occurred.
- **Accessibility** — A compact menu, focusable plan sections, reading options, a temporary checklist, and a phone script support use on small or shared devices. The [test map](traceability.md) links these changes to tenant journeys.
- **Validation** — Application revision e6ca16d passed 83 pytest, 71 Vitest, and 75 Chromium checks. Ruff, mypy, Alembic drift detection, ESLint, Prettier, TypeScript, and the build passed. The existing Starlette deprecation warning remains. Additional compiled-site checks covered 6 routes in 4 languages at 320 CSS pixels with all reading options enabled. No horizontal overflow or browser errors were observed. Chromium generated a Letter PDF of each guide.
- **Next** — Prioritize independent language review, keyboard and screen reader checks on physical devices, and broader testing of ambiguous postal areas. Retain the earlier publication, deployment, and provider verification priorities.

## Public source and place milestone · 2026-12-25

Estimated delivery is **about 60%** of the full product. This planning judgment uses the original weights and gives partial credit for tested local workflows. The [requirements register](product-requirements.md) has 22 Local and 21 Partial entries. A local result carries no certification of legal accuracy, usability, or production readiness.

| Workstream | Weight | Credit within area | Weighted points | Basis |
| --- | --- | --- | --- | --- |
| Platform and operations | 15% | 50% | 7.5 | Compiled local preview, database upgrades, and a recurring worker. No maintained hosting or recovery exercise. |
| Navigation and catalog | 15% | 75% | 11.25 | Issue preparation, related concerns, relevant national links, and searchable citations. A reviewed pilot remains open. |
| Location | 15% | 75% | 11.25 | Dated county reconciliation, place selection, and county intersections. No boundary succession or complete municipal register. |
| Directory and matching | 20% | 62.5% | 12.5 | Whole-place matching, public office validation, optional distance ordering, and HUD fallbacks. No approved service records or independent ranking evaluation. |
| Legal information and review | 20% | 50% | 10 | Official documents, live publication metadata, source change detection, and blocked dependencies. No qualified sign-off on legal explanations. |
| Access, privacy, and administration | 15% | 50% | 7.5 | Bilingual guide, anonymous browser flows, and print checks. Manual accessibility, language, security, and privacy assessments remain open. |

### Data observed locally

- The 2024 Census load contains 51 state-level areas, 3,144 counties and equivalents, 19,479 selected places, and 20,727 county links. See [geographic limitations](geographic-data.md). The catalog has 56 topics.
- The source API returned 93 references to 70 destinations after stripping fragments. These comprise 17 federal section or paragraph references, 25 New Jersey and Newark references, and 51 HUD state and district routes. State routes come from the [HUD index](https://www.hud.gov/states) and need individual checks.
- The [worker](source-monitoring.md) refreshed 50 HUD publication records. A Rule result linked to [Federal Register document 2026-25479](https://www.govinfo.gov/content/pkg/FR-2026-12-15/pdf/2026-25479.pdf). The federal section checks extracted 77 distinct public law identifiers from 13 sections. These observations describe the scan date only.
- The last pass reached 16 of 19 monitored destinations. The [New Jersey court PDF](https://www.njcourts.gov/sites/default/files/forms/10288_info_tenants.pdf?cb=14596a12), [Newark rent office](https://www.newarknj.gov/255/Division-of-Rent-Control), and [Newark tenant office](https://www.newarknj.gov/617/Office-of-Tenant-Legal-Services) were unavailable to the worker. Manual follow-up remains necessary.
- PostgreSQL contained 0 programs, editorial versions, or staff grants. The public referral and guidance feeds were empty. Automated source observations grant no approval.

### Validation and limits

- Application revision d608b07 passed 81 pytest tests, 69 Vitest tests, and 60 Playwright Chromium tests. Ruff, mypy, Alembic drift detection, ESLint, Prettier, TypeScript, and the production build passed. The existing Starlette test client deprecation warning remains.
- The compiled local site passed a separate Chromium check at 360 CSS pixels. The check used real API responses, searched by section and public law number, selected a HUD document type, inspected the PDF destination, and checked page widths and browser errors. English and Spanish guides generated 2-page Letter PDFs. Physical printing, screen readers, translation fidelity, and non-Chromium engines still need review.
- The worker ran against real sources and recorded repeated snapshots. The daily interval has not been observed over a full day. Long-term operation requires persistent storage, a scheduler, and monitored delivery of findings. The development database and servers are temporary.

### Release priorities

1. Assign qualified reviewers, confirm the affected sources manually, and complete a small [Newark pilot](coverage-strategy.md) across rent increases, deposits, and repairs. Verify providers independently. Exercise corrections and withdrawal with real evidence before public use.
2. Select a deployment target and license. Separate database privileges, secure staff identities, limit abuse, and test restoration, incident response, and scheduled alerts.
3. Review accessibility with assistive technology, validate translations, and test full journeys with tenants under appropriate privacy safeguards. Evaluate ranking on reviewed examples and measure [quality indicators](quality.md).
4. Reconcile new boundaries and dates, account for partial service areas, and expand searchable legal evidence and verified services as review capacity permits.

## Historical review and matching milestone · 2026-12-24

Estimated engineering delivery is **about 49%** under the original weighting. The score reflects tested local workflows. There is no public launch, independently reviewed guidance, or verified provider coverage. See the [requirements](product-requirements.md) for 20 local, 21 partial, and 2 proposed behaviors and the [evidence map](traceability.md) for the boundaries of these assessments.

| Workstream | Weight | Credit within area | Weighted points | Evidence and limits |
| --- | --- | --- | --- | --- |
| Platform and operations | 15% | 37.5% | 5.625 | Reversible migrations, rollback isolation, concurrent record locks, and a review queue. Production recovery and monitoring remain open. |
| Navigation and catalog | 15% | 75% | 11.25 | Distinct preparation guides for 56 topics, multiple selections, urgent exits, printable questions, and coverage gaps. No user study or real sourced pilot. |
| Location | 15% | 50% | 7.5 | County name disambiguation and edition checks build on the dated national load. Municipal and boundary transitions remain open. |
| Directory and matching | 20% | 50% | 10 | Versioned referrals, contact options, access filters, self-comparison, ordering, and shared links tested with controlled inputs. No verified corpus or relevance benchmark. |
| Legal information and review | 20% | 37.5% | 7.5 | Source checks, independent decisions, scope matching, and withdrawal work locally. No legal research credit. Qualifications, historical rules, conflicting authority, and source monitoring remain open. |
| Access, privacy, and administration | 15% | 50% | 7.5 | Keyboard, reflow, anonymous correction, and staff control checks. Manual accessibility, authenticated deployment, and infrastructure privacy audits remain open. |

### Validation

- Application and test revision 9b23bf4 passed 64 pytest checks, 68 Vitest checks, and 48 Chromium checks. Ruff, mypy, Alembic drift detection, ESLint, Prettier, TypeScript, and the production build passed. The Starlette test client deprecation warning remains.
- The [browser scenarios](../web/e2e) exercise portions of all 25 journeys. Provider and legal examples use intercepted responses or temporary database transactions. No positive production referral was attempted. Print tests use media emulation. Automated accessibility checks do not establish WCAG conformance.
- The local database contained 3,195 geographic identities from the 2024 snapshot, 56 issues, and 11 groups. There were 0 programs, editorial versions, decisions, staff grants, or correction reports. No staff account was provisioned. The directory and guidance feeds remain empty.
- Verification and withdrawal checks use the development trust boundary described in the [review desk](review-desk.md). Active clients can temporarily retain withdrawn material between refreshes. Built-in browser printing bypasses the app’s freshness check.

### Next priorities

1. Separate production database privileges and authenticated editorial identities. Rehearse report escalation, recovery after withdrawal, and source change review. Add abuse controls before accepting public reports.
2. Confirm qualified reviewer capacity for the proposed Newark pilot. Research a small set of topics and providers independently. Test the complete release flow before any publication.
3. Resolve municipal and partial service territories, geographic changes, and shared evidence dependencies. Test assistive technology, language access, and actual print layouts.
4. Evaluate ranking on reviewed examples, profile full-list queries, and measure [product indicators](quality.md) with documented inputs. Distance ordering and production hosting remain open.

## Historical baseline · 2026-12-24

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

### Priorities at the baseline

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

## Planning record for the review and matching milestone

Start from f8eef41 and keep the existing weights. Prioritize the following work in dependency order.

1. Protect new versions, source details, independent decisions, and review cutoffs in PostgreSQL. Retain an audit trail, including withdrawn and superseded records.
2. Connect approved guidance and program versions to public reads with explicit location and topic boundaries. Exercise positive paths only with isolated test inputs.
3. Help tenants resolve ambiguous counties, follow overlapping issues, compare contact routes, and check optional criteria privately.
4. Test stale information, keyboard access, and recovery. Reassess each workstream using the evidence available. Keep real publication contingent on independent human review.

The target is roughly halfway through engineering delivery. Continue to report reviewed geographic, legal, and referral coverage separately.
