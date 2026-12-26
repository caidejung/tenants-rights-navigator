# Tenant experience and validation

Use familiar housing terms and short headings. Put the rental location, issue, and next action in reading order. Keep navigation available without questions. Reserve dark ink and teal for text and actions, warm neutrals for surfaces, and amber for emphasis. Pair icons with visible labels. Use a readable serif for page titles and a system sans serif for forms. Avoid motion and do not rely on color to signal status.

## Release checks

- Design for WCAG 2.2 AA. Test at 320 CSS pixels, 200% text size, and with a keyboard and screen reader. Check 4.5:1 body contrast, 3:1 control contrast, visible focus, logical order, skip navigation, reduced motion, and clearly labeled controls. Aim for 44 CSS pixel targets.
- Check loading, retry, empty, and unavailable states separately. Announce updated results politely. Move focus to the new heading after navigation. Clear private state and prevent stale responses from restoring it.
- Run unit checks for parsers and policy, isolated PostgreSQL integration tests for migrations and API contracts, and browser tests for critical journeys. Use controlled examples only in tests. Record manual gaps separately. No automated score establishes conformance.

## Indicators for future evaluation

| Indicator | Calculation and context |
| --- | --- |
| Task completion | Completed assigned journeys divided by attempts in a consented study |
| Geographic recognition | Distinct selectable county identities divided by expected identities for the same official vintage |
| Search relevance | Reviewed evaluation queries with an expected result in the top 5 divided by all queries, including misses |
| Referral currency | Current, verified, reachable offerings divided by all listed offerings at audit time |
| Local guidance | Pilot issue and area pairs with current, approved guidance divided by planned pilot pairs |
| Accessibility | Audited journeys passing all applicable criteria divided by audited journeys, with individual failures reported |
| Response time | 95th percentile elapsed time by operation in a documented controlled load test |
| Privacy | Synthetic leak checks with no exposed input divided by executed leak checks, with any leak blocking release |

Use fixed test sets or explicit research consent. Keep raw tenant inputs out of metrics. Report an empty denominator as unavailable, along with date, environment, and sample size for actual observations.

## Evaluate directory synonyms locally

Run `node web/evaluate.ts < .local/benchmark.json` with a fixed, independently judged evaluation set. Keep the input private and use invented search phrases without tenant details. The [input definition](../web/evaluate.ts) requires a revision label, geographic edition, UTC capture timestamp ending in Z, public resources and topics from the same snapshot, and synonym pairs. Use the resources and issues API arrays for resources and topics. Each pair needs a unique id, 2 distinct terms, and the expected program key. Optional state, county, city, and issue filters apply to both terms. Confirm geographic combinations independently.

Record the commit, input digest, catalog language, review evidence, and result. Only unexpired services in the selected edition at capture time compete. Missing targets still count as misses. R22 requires both terms in every pair to find the target in the top 5. A null rank indicates no match. Exit 0 means all pairs passed, 1 means misses or an empty set, and 2 indicates invalid input. The [synthetic tests](../web/src/evaluation.test.ts) exercise scoring only. No independently reviewed benchmark is available yet.
