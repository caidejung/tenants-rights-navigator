# Data dictionary and review history

Start here for the shared rules of the [relational model](model.md). The tables describe design intent only.

- Each heading names a relation. PK marks every component of its primary key in listed order. FK points to the referenced relation and key. A question mark after the type permits null. All other fields are required. A dash means no key role.
- Standalone bigint identity keys are positive and generated once. Shared keys and junction keys reuse their parent values. Never recycle identifiers. Restrict deletion and key changes on all references. Retire identities and supersede versions instead of cascading through evidence.
- Require trimmed, nonempty text, valid language tags for locales, named time zones for local schedules, and reviewed safe web destinations for URLs. Use controlled text checks for named alternatives. Validate external codes against their named scheme. Keep opaque private references out of public output.
- Enforce primary, foreign, unique, and row-local checks in PostgreSQL. Use deferred integrity checks for cross-row identity, subtype completeness, and cycle prevention. Check evidence quality, staff permissions, required child counts, and publication conditions in the approval transaction and again before serving. Conditions described as publication gates may remain incomplete in drafts.
- Nullable details mean unknown unless a specific absence meaning is given. Do not use empty strings or synthetic sentinel dates. Use positive positions and sequence numbers. Use UTC instants for review operations.

## actor

An accountable staff principal for editorial work.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Permanent staff identity |
| `subject_key` | text | — | Opaque staff directory reference, never a tenant identifier |
| `disabled_at` | timestamptz? | — | Access cutoff, null while enabled |

Unique subject_key. Deactivation preserves past attribution. Staff authentication and role assignment remain outside the content model.

## item

A durable identity shared by all revisions of a reviewable object.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Stable content identity |
| `kind` | text | — | Detail relation name for this item |
| `merged_into` | bigint? | FK → `item.id` | Surviving identity after confirmed deduplication |

Allow only the detail kinds defined below or in the domain dictionaries. Keep kind immutable. A merger must point to a different item of the same kind without cycles. Preserve redirects and record the reason in a decision.

## revision

A frozen submission, including its owned detail and junction rows.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Exact evidence or content version |
| `item_id` | bigint | FK → `item.id` | Owner of this revision |
| `number` | integer | — | Positive revision sequence |
| `previous_id` | bigint? | FK → `revision.id` | Prior submission in this lineage |
| `author_id` | bigint | FK → `actor.id` | Accountable submitter |
| `created_at` | timestamptz | — | Submission instant after or equal to prior submission |
| `reason` | text | — | Why the submission was made |
| `public_note` | text? | — | Sanitized explanation required for material public corrections |

Unique (item_id, number) and unique non-null previous_id. Require consecutive numbering under an item lock. The first has no predecessor. Later revisions reference the immediately preceding revision of the same item. Require exactly 1 matching shared-key detail at commit. Keep independent translations as separate items.

## assignment

A review responsibility period for a revision.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Assignment history key |
| `revision_id` | bigint | FK → `revision.id` | Work under review |
| `owner_id` | bigint | FK → `actor.id` | Primary reviewer |
| `backup_id` | bigint | FK → `actor.id` | Escalation contact |
| `risk` | text | — | Emergency, time-sensitive, intake, ordinary, or stable |
| `assigned_at` | timestamptz | — | Start of responsibility |
| `ended_at` | timestamptz? | — | Exclusive end, null while active |

Unique (revision_id, assigned_at). Owner and backup must differ. End must follow start. Prevent overlapping periods per revision. Require an open assignment for published content.

## decision

An append-only review or visibility action against an exact revision.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Audit event identity |
| `revision_id` | bigint | FK → `revision.id` | Subject of the decision |
| `sequence` | integer | — | Positive event order in this revision |
| `actor_id` | bigint | FK → `actor.id` | Authorized decision maker |
| `role` | text | — | Staff role at action time |
| `action` | text | — | Verify, dispute, expire, discontinue, approve, publish, withdraw, supersede, or restore |
| `acted_at` | timestamptz | — | Event instant no earlier than submission |
| `next_check` | timestamptz? | — | Earliest required reassessment for a verification |
| `reason` | text | — | Evidence finding or justification for the transition |

Unique (revision_id, sequence). Lock the item and allocate the next sequence. Require increasing occurrence times or break ties by sequence. Only a successful verification sets next_check, strictly after acted_at. Never change a prior decision to correct an error.

## report

A structured issue raised about the version seen.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Follow-up identity |
| `revision_id` | bigint | FK → `revision.id` | Reported version |
| `reason` | text | — | Broken contact, inaccurate scope, stale content, access barrier, or other |
| `received_at` | timestamptz | — | Receipt instant |
| `resolution_id` | bigint? | FK → `decision.id` | Disposition, null while open |

Allow repeated reports. A resolution decision must address the same revision and postdate receipt. No reporter identity, session key, or narrative.

## source

An exact source edition or provider confirmation, sharing a revision key.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Source edition identity |
| `title` | text | — | Published title or concise confirmation subject |
| `issuer` | text | — | Responsible issuing body or confirming role |
| `publisher` | text | — | Host or publishing organization |
| `class` | text | — | Primary authority, agency guidance, court procedure, provider evidence, geographic reference, recommendation, or education |
| `edition` | text | — | Document number, version label, or confirmation reference |
| `url` | text? | — | Canonical public source link |
| `private_ref` | text? | — | Restricted archive or confirmation locator without tenant details |
| `published_on` | date? | — | Publication date when established |
| `retrieved_at` | timestamptz | — | Collection instant no later than submission |
| `method` | text | — | Official text, archival comparison, or direct confirmation |

Require an official URL or restricted confirmation reference. Require a publicly checkable citation before using a source to support a public legal statement. A later edition is a new revision. Do not reject historical evidence solely because a newer edition exists.

## citation

An evidenced assertion or conflicting passage in a revision.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Evidence link identity |
| `revision_id` | bigint | FK → `revision.id` | Supported or challenged submission |
| `source_id` | bigint | FK → `source.revision_id` | Specific source edition |
| `assertion` | text | — | Stable field path or passage locator within the submission |
| `pinpoint` | text | — | Section, page, or confirmation reference |
| `role` | text | — | Supports, limits, contradicts, or supersedes |
| `analysis` | text | — | How the cited material affects this assertion |

Unique (revision_id, source_id, assertion, pinpoint, role). Forbid self-reference. Sources are evidence roots and cannot own citations. Resolve contrary evidence before approving a dependent conclusion.

## Publication decisions

Start unverified and unpublished. Interpret the latest evidence action separately from the latest visibility action. A verification needs a qualified reviewer other than the author. An independent approver must accept that exact verified submission before publication. Recheck authorization and evidence in the same transaction. Require current verification for internal dependencies such as source editions without exposing them as standalone public pages.

Dispute, expiry, discontinuation, supersession, and withdrawal immediately block public use. A lapse at next_check blocks reads without waiting for an event. A renewed check before lapse may preserve existing approval for unchanged content. After a block, require fresh verification, approval, and explicit restoration or a new approved replacement. Prevent simultaneous public versions for the same item. Never revive an older version implicitly. Keep review history available to authorized staff.

Follow the [editorial intervals](../editorial-lifecycle.md). Derive the review queue from assignments, reports, and verification decisions. On a dependency change, traverse reverse references and recheck each affected output. This model stores no tenant data.

## Domain dictionaries

The shared-key detail relations are source, geo_release, mandate, claim, publication, organization, program, contact_route, and pathway. Only these names are valid item kinds. The geographic release owns its manifest and dated representations. Catalog reference data and staff identities use independent keys.

- [Geography and jurisdiction](geography.md) covers geographic releases and authority
- [Issues and legal information](legal.md) covers classification, scope, legal changes, and publication
- [Assistance and referrals](directory.md) covers operators, coverage, eligibility, access, and pathways
- [Relationship diagrams](relationships.md) show the links across domains
- [Indexing and query design](access-paths.md) identifies existing keys and candidate access paths
