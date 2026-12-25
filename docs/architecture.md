# Proposed architecture and governance responsibilities

The local prototype implements the following subset. The broader model remains a design target.

## Running components

| Boundary | Current behavior | Remaining limitation |
| --- | --- | --- |
| [React shell](../web/src/App.tsx) | Hash navigation, temporary selections, local filtering, and a shared urgent dialog | English only, no offline operation or complete accessibility audit |
| [FastAPI](../navigator/api.py) | GET /api/health checks PostgreSQL. GET /api/issues returns the catalog. GET /api/locations returns the active release. GET /api/resources returns eligible public records. | Full lists are fetched to keep searches local. Evaluate response size and freshness before scaling the directory. |
| [SQLAlchemy](../navigator/models.py) | Issue metadata, dated state and county identities, program submissions, geographic and topic joins, and a provisional review table | No legal claim storage, staff access model, or production approval process |
| [Alembic](../migrations/versions) | Versioned schema changes, database comparison, and isolated upgrade and downgrade testing | No production deployment, recovery rehearsal, or operational monitoring |

The service has no public write endpoints. Local CLI operations require database access. The directory read requires a current approval on the latest review, safe HTTPS destinations, active area coverage, and a submission without a withdrawal. These preliminary filters cannot establish source quality. Do not promote records manually. Before public use, bind every decision to an immutable version, enforce reviewer roles, and invalidate dependent views after changes.

The [national links](../web/src/ui.tsx) reference [USA.gov emergency housing](https://www.usa.gov/emergency-housing), [rent assistance](https://www.usa.gov/emergency-pay-rent), [landlord complaints](https://www.usa.gov/tenant-rights), and [Legal Services Corporation](https://www.lsc.gov/about-lsc/what-legal-aid/i-need-legal-help). They are navigation aids outside the verified directory. Recheck their destinations and assign an editorial owner before public release.

## Intended responsibilities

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

## Relational design guide

Read the [conceptual model](database/model.md) and [Mermaid views](database/relationships.md) first. The dictionary is split by ownership so changes to a domain can be reviewed with their dependent joins.

| Design reference | Decisions recorded |
| --- | --- |
| [Shared dictionary](database/dictionary.md) | Key notation, revision identity, evidence, review history, and publication checks |
| [Geography](database/geography.md) | Release manifests, place roles, codes, jurisdiction mandates, and successor relationships |
| [Taxonomy and legal information](database/legal.md) | Issue labels, claim conditions, change history, citations, and publications |
| [Directory](database/directory.md) | Program operators, service areas, criteria, contact methods, and pathways |
| [Access paths](database/access-paths.md) | Candidate indexes, filtering order, search evaluation, and spatial alternatives |

Sources, geographic releases, mandates, claims, publications, organizations, programs, contact routes, and pathways each use the shared revision key. Issue classification remains editorial reference data. It must not contain unsourced legal assertions. Staff decisions reference authenticated principals without introducing tenant identities.

## Decisions before schema implementation

- **Approval and withdrawal.** Choose between deferred database enforcement and a single controlled write service for multi-record publication gates. Keep row constraints in PostgreSQL. Test lock order, concurrent withdrawal, direct reads, and outage behavior before permitting cached results.
- **Geographic changes.** Rebinding every affected mandate and service area to a new release is explicit but expensive. Evaluate independently reviewed equivalence mappings for unchanged boundaries. Leave partial territories unresolved until maintainers can verify a narrower area without an address.
- **History and localization.** Decide whether browse metadata needs full revision history beyond preserved slugs and language review. Resolve staff retention limits and the treatment of translated provider descriptions without duplicating program identities.
- **Matching.** Confirm the supported eligibility dimensions, units, and time periods with reviewers. Leave complex exceptions for provider confirmation. Benchmark search and spatial options only with approved evaluation data.
- **Operations.** Choose a supported PostgreSQL version, evidence archive, staff identity provider, and recovery procedure before deployment. Confirm that a backup restore cannot undo a subsequent withdrawal.

Update dictionary rows, dependent diagram edges, [traceability checks](traceability.md), and index references together when a relationship changes. Model changes alone cannot establish coverage or provider availability.
