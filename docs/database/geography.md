# Geographic and jurisdiction dictionary

Apply the [shared key and nullability rules](dictionary.md). A release describes geographic recognition. A jurisdiction identifies an authority. Mandates document where that authority can act on a subject. Program areas have their own evidence. Keep these decisions independent under [R43](../product-requirements.md).

## geo_release

A reconciled national snapshot under the revision and decision lifecycle.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Release identity for this snapshot |
| `series` | text | — | Curated geographic series |
| `edition` | text | — | Distinct release label |
| `as_of` | date | — | Reference date for comparison |
| `report_ref` | text | — | Restricted reconciliation and exception report |

Unique (series, edition). Require a single promoted national snapshot at a time and cited release inputs. Record approvals against the reconciliation report. Rebuilds get new edition labels.

## release_input

An independently traceable input file in a release.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Manifest entry key |
| `release_id` | bigint | FK → `geo_release.revision_id` | Owning release |
| `source_id` | bigint | FK → `source.revision_id` | Publisher metadata and vintage |
| `locator` | text | — | Official dataset or file locator |
| `digest` | text | — | Algorithm and integrity digest |
| `boundary_on` | date | — | Boundary reference date |
| `layout` | text | — | Source layout and version |
| `crs` | text? | — | Coordinate reference system, required for spatial inputs |

Unique (release_id, locator). Require documented compatibility between input dates and the release date before promotion.

## place

A lasting geographic identity independent of its name or code.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Permanent key for the geographic feature |

Retain retired identities. Confirm continuity before reusing an identity across editions. Exact names cannot establish continuity.

## area

A place in a particular role in a given release.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Exact area version referenced by scope records |
| `place_id` | bigint | FK → `place.id` | Stable feature |
| `release_id` | bigint | FK → `geo_release.revision_id` | Snapshot in which this representation occurs |
| `level` | text | — | National, state, county, municipal, district, or lookup |
| `type_label` | text | — | Published classification including equivalent types |
| `official_name` | text | — | Source spelling including diacritics |
| `status` | text | — | Legal, statistical, or both |
| `input_id` | bigint | FK → `release_input.id` | Source file for this representation |
| `row_ref` | text | — | Original feature locator within the file |
| `boundary_ref` | text? | — | Reproducible geometry reference when available |

Unique (release_id, place_id, level). Require an input from the same release. Store a separate role when the same place serves multiple levels. Distinct features may have coincident boundaries.

## area_code

An external identifier valid in a dated namespace.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `area_id` | bigint | PK, FK → `area.id` | Coded representation |
| `scheme` | text | PK | Agency, level, and identifier namespace |
| `release_id` | bigint | FK → `geo_release.revision_id` | Identifier vintage |
| `code` | text | — | Original code as text with leading zeros |

Unique (release_id, scheme, code). Require release_id equal to the parent area's release through a composite FK to a declared unique (id, release_id) on area. This deliberate repetition supports collision checks. Validate level compatibility and width against the release manifest.

## area_alias

An alternative lookup name in a release.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `area_id` | bigint | PK, FK → `area.id` | Candidate area |
| `locale` | text | PK | Language of alias |
| `alias` | text | PK | Display spelling or former name |
| `kind` | text | — | Alternate, historic, translated, or postal |

The same alias may identify many places. Never auto-confirm an ambiguous result. Postal labels are suggestions only.

## area_relation

A sourced spatial or historical link between area representations.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `origin_id` | bigint | PK, FK → `area.id` | Origin endpoint |
| `target_id` | bigint | PK, FK → `area.id` | Target endpoint |
| `relation` | text | PK | Contains, overlaps, or succeeded_by |
| `source_id` | bigint | FK → `source.revision_id` | Boundary or change evidence |
| `effective_on` | date? | — | Official change date if established |

Forbid self-links and containment cycles. Store contains from larger to smaller and overlap once in ascending ID order within a release. Successor links run from prior to later editions and can be many-to-many. A successor never inherits evidence automatically.

## jurisdiction

A distinct issuing authority in the planning inventory.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Stable authority identity |
| `code` | text | — | Permanent K reference |
| `kind` | text | — | Federal, state, county, municipal, court, or separately reviewed authority |

Unique code. Require K followed by digits. Keep the same authority through confirmed renames and record dated names in mandates. Shared territory does not merge authorities.

## mandate

An evidenced subject and territorial reach for an authority.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Reviewed scope version |
| `jurisdiction_id` | bigint | FK → `jurisdiction.id` | Issuing body |
| `area_id` | bigint | FK → `area.id` | Exact geographic representation |
| `issuer_name` | text | — | Official name in this period |
| `subject` | text | — | Reviewed power or procedural remit |
| `extent` | text | — | Whole, partial, or unresolved |
| `limits` | text? | — | Required detail for partial or unresolved extent |
| `starts_on` | date? | — | Earliest confirmed applicability, unknown blocks time-specific conclusions |
| `ends_on` | date? | — | Exclusive end when known |
| `end_state` | text | — | Bounded requires ends_on, open or unknown requires null |

Require a supporting citation, a resolved scope, and an end after the start when bounded. Permit many areas per authority and several authorities per area. Never use this link as evidence of a provider's reach.

## Reconciliation and matching

For each future import, compare every in-scope state and county role against the same dated reference. Count selectable county roles once per release, including independent cities and equivalents. Let the District of Columbia have state and county roles through separate area rows. These classifications follow the [Census geography glossary](https://www.census.gov/programs-surveys/geography/about/glossary.html). For county GEOIDs, validate 2 state digits plus 3 county digits against the [Census identifier guide](https://www.census.gov/programs-surveys/geography/guidance/geo-identifiers.html). No per-state schema or fixed national count is required.

A city may overlap several counties. Only a confirmed containment path or independently selected area supports an automatic whole-area match. A partial intersection, unresolved exception, or unknown historical mapping cannot establish local scope. Allow confirmed broader information and display each gap separately.

Compare names, relationships, and boundaries even where codes match. Before promotion, reconcile dependent mandates and program areas. A changed binding requires a new reviewed version. Unchanged places also require an explicit mapping to the new snapshot before reuse. Prefer copying reviewed references into replacement revisions over silently redirecting old foreign keys. This increases review work but preserves historical evidence. Follow the [release and rollback procedure](../geographic-data.md).
