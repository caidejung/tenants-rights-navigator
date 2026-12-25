# Proposed architecture and governance responsibilities

This document describes future responsibilities. No application, database, import process, or verification service exists here.

| Component | Responsibility | Boundary to preserve |
| --- | --- | --- |
| React and TypeScript | Accessible topic browsing, manual rental location, visible gaps, and temporary tenant choices | Never imply local completeness from a recognized place or retain sensitive answers |
| Python and FastAPI | Apply shared publication, scope, and service checks to all public reads before search ordering | Enforce staff permissions separately. A direct link must not bypass withdrawal. |
| PostgreSQL and SQLAlchemy | Relate durable identities to dated versions, evidence, decisions, and many-to-many geographic relationships | Keep tenant input out of editorial records. Preserve referential history across merges and withdrawals. |
| Alembic | Manage reviewed structural changes when persistence is introduced | Version geographic releases and editorial decisions separately from schema revisions |

## Information flow

1. A tenant selects an issue or searches directly. Resolve only confirmed geographic context. The public response should distinguish recognized area, available guidance, available procedures, and services confirmed for the area independently.
2. For legal material, follow the claim version to the relevant authority, conditions, exceptions, and evidence. For a service, follow the program to its operator, current route, geographic reach, and criteria. Never treat an eligibility answer as proof of geographic reach.
3. Require approved versions and current dependencies for both paths. If review state cannot be established, withhold the item. Distinguish a failed lookup from an empty result. Include source and review details in accessible outputs.
4. An authorized withdrawal must reach direct views, results, excerpts, caches, and future print output. Recheck visibility before serving derived content. Keep review evidence private even when the resulting citation is public.

## Reconciliations and remaining decisions

- The K identifiers describe research candidates. R43 requires national location recognition. Keep the geographic release independent of the authority inventory and the expansion of reviewed legal content.
- R10 addresses how to label the authorities relevant to a rental. Some structures lack a level or share roles. Show only applicable, reviewed levels. R12 still defers ambiguous county matches while preserving independent city matches.
- R26 now distinguishes legal authority from explanatory sources. R28 requires explicit approval in addition to review dates. The [editorial policy](editorial-lifecycle.md) separates evidence status from public visibility.
- R05 requires urgent access. If no safe route exists, disclose the gap instead of presenting an unverified number. The [pilot](coverage-strategy.md) still requires an urgent fallback before releasing an affected path.
- Before implementation, decide how to select geographic vintages, represent partial service areas without precise addresses, and handle unresolved boundary changes. Evaluate whether spatial extensions are justified after documenting actual query needs.
- Before publication, assign qualified reviewers and backups, validate capacity against the proposed review clock, and decide how to invalidate every dependent view during an outage. Agree on audit retention, minimum aggregation sizes, and processor controls before enabling those stores.

See the [governance checks](traceability.md) for acceptance examples. A design choice remains open until its implementation and review evidence are recorded.
