# Proposed architecture and governance responsibilities

The local prototype implements the following subset. The broader model remains a design target.

## Running components

| Boundary | Current behavior | Remaining limitation |
| --- | --- | --- |
| [React shell](../web/src/App.tsx) | Hash navigation, temporary selections, local filtering, and a shared urgent dialog | English, Spanish, French, and Simplified Chinese controls and guides. Independent language review, offline support, and manual accessibility testing remain open. |
| [FastAPI](../navigator/api.py) | GET /api/health checks PostgreSQL. GET /api/issues returns the catalog. GET /api/locations and GET /api/municipalities return the active geographic choices. GET /api/postal delivers the national ZIP hint index without search parameters. GET /api/sources and GET /api/publications separate indexed citations from recent federal documents. GET /api/resources and GET /api/guidance return current public versions. POST /api/reports accepts structured corrections. | Full lists are fetched to keep searches local. Evaluate response size and freshness before scaling the directory. |
| [SQLAlchemy](../navigator/models.py) | Issue metadata, dated state, county, and place identities, program submissions, geographic and topic joins, immutable editorial versions, decisions, permission grants, and correction reports | No production identity service or shared evidence archive |
| [Alembic](../migrations/versions) | Versioned schema changes, database comparison, and isolated upgrade and downgrade testing | No production deployment, recovery rehearsal, or operational monitoring |

The [compiled preview](../navigator/site.py) serves the built client and the API from the same origin. The [daily worker](source-monitoring.md) runs independently of browser requests. It records observations even when a publisher is unavailable. Tenant choices never determine which publisher to contact.

### Local publication path

The [review desk](review-desk.md) binds decisions to an editorial_edition primary key comprising kind, key, and version. A JSONB snapshot captures all submitted wording and citations. A program snapshot references an existing private program by key and operator. This preserves the exact reviewed content across corrections. References inside the snapshot rely on application validation. The normalized [relational design](database/model.md) remains the target for reusable evidence and cross-record dependencies.

| Relation | Integrity boundary |
| --- | --- |
| postal_hint | Edition, Census ZIP area, and candidate area form a composite key. A foreign key ties the area to the same edition. No tenant searches enter this table. |
| locality and county_part | Dated place code and geographic reference point with links to counties in the same state and edition. The links restrict choices without inferring the rental county. |
| source_check | A URL and observation time identify a check. A missing digest indicates failure. A successful check may include the publisher's currency statement and public law numbers. |
| register_snapshot | UTC observation time identifies a batch. JSONB holds validated public document metadata. A null batch records an unavailable feed. No batch can publish an editorial version. |
| editorial_edition | Positive integer version per program or guidance key. Author, submission time, reason, and validated payload are required. A newer draft hides previous versions. |
| decision | Foreign key to an edition plus unique action per version. Actor, decision time, and reason are mandatory. Only verification has a required future cutoff. PostgreSQL triggers block edits and deletions on both history tables. |
| editorial_permission | Login, role, and territory identify a grant. The expiration is mandatory. Legal reviewers require exact territory assignments. |
| correction_signal | Generated ID and edition reference with predefined reason and receipt time. A partial unique index limits duplicate open reports. Resolution requires editor, disposition, and time together. |

The [visibility query](../navigator/publication.py) checks current verification, independent approval, publication, dependency dates, active geographic edition, and topic references. Legacy program_review rows cannot grant visibility. No tenant choices are stored in these relations. Staff actions use transaction-scoped advisory locks. The [staff checks](../navigator/staff.py) assume trusted database access. They cannot protect against direct database writers.

Public reads fetch whole lists and recheck scope per item. Measure query counts and transfer costs before scaling. Clients refresh at review cutoffs, on return, and about every minute while active. An open tab may lag a withdrawal. App printing rechecks the feed. Browser print commands and existing paper copies remain outside that protection.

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
