# Issue taxonomy and legal information dictionary

Use the [dictionary conventions](dictionary.md) and [geographic keys](geography.md). Keep [catalog identifiers](../rental-issues.md) stable while allowing wording, navigation, and authority to change. Catalog metadata describes tenant questions. Legal conclusions belong to reviewed claims.

## issue_group

A browse parent.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Group identity |
| `code` | text | — | Permanent G identifier followed by digits |
| `title` | text | — | Plain navigation label |

Unique code and title. Keep a retired group until every active child has a new parent.

## issue

A tenant question with a permanent identity.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Topic identity |
| `code` | text | — | Permanent I identifier followed by digits |
| `group_id` | bigint | FK → `issue_group.id` | Single browse parent |
| `priority` | text | — | First, next, or later, independent of urgency |
| `retired_at` | timestamptz? | — | Retirement instant, null while active |

Unique code. Require 1 canonical slug for active issues and preserve old routes. A retired issue can point to successor choices through issue_link.

## issue_slug

A current or historical URL segment.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `slug` | text | PK | Globally unique URL segment |
| `issue_id` | bigint | FK → `issue.id` | Destination topic |
| `canonical` | boolean | — | True for the preferred segment |

Require lowercase alphanumeric words separated by single hyphens. A partial unique key on issue_id where canonical limits the current route to 1. Reserve previous slugs permanently.

## issue_text

A localized catalog entry.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `issue_id` | bigint | PK, FK → `issue.id` | Described topic |
| `locale` | text | PK | Content language |
| `title` | text | — | Tenant-facing label |
| `description` | text | — | Distinguishing scope |
| `example` | text | — | Editorial example question without tenant data |
| `reviewer_id` | bigint? | FK → `actor.id` | Language reviewer, null until reviewed |
| `reviewed_at` | timestamptz? | — | Required exactly when reviewer_id is present |

Require label, scope, and example in every published locale. Require independent language review before activating the locale.

## issue_term

A proposed or reviewed search expression.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `issue_id` | bigint | PK, FK → `issue.id` | Search target |
| `locale` | text | PK | Language of the term |
| `term` | text | PK | Trimmed normalized expression |
| `kind` | text | — | Synonym or everyday query |
| `reviewer_id` | bigint? | FK → `actor.id` | Reviewer of term fit |
| `reviewed_at` | timestamptz? | — | Present exactly with reviewer_id |

Require matching issue_text through a composite FK on (issue_id, locale). Permit the same term for several issues. Activate only after review. Reset the paired review fields when meaning changes.

## issue_link

A directed suggestion or retirement mapping.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `from_id` | bigint | PK, FK → `issue.id` | Starting topic |
| `to_id` | bigint | PK, FK → `issue.id` | Suggested topic |
| `kind` | text | PK | Related or replacement |

Reject self-links. Require a retired origin for a replacement and prohibit replacement cycles. Ordinary related links may be reciprocal.

## source_scope

An authority addressed by a specific source edition.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `source_id` | bigint | PK, FK → `source.revision_id` | Source edition |
| `jurisdiction_id` | bigint | PK, FK → `jurisdiction.id` | Cited authority |
| `role` | text | PK | Issuer or covered authority |

Require issuer identification for legal citations. Multiple covered jurisdictions may differ from the issuer. A provider confirmation may have no legal scope.

## claim

An independently reviewable statement in a specific language and effective period.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Exact statement |
| `locale` | text | — | Language of the reviewed wording |
| `kind` | text | — | Binding, agency, procedure, recommendation, or educational |
| `wording` | text | — | Plain statement without personalized advice |
| `task` | text | — | Tenant objective |
| `event` | text | — | Trigger for selecting the relevant law or procedure |
| `adopted_on` | date? | — | Adoption date when established |
| `starts_on` | date? | — | First effective day when known |
| `ends_on` | date? | — | First day outside the effective period |
| `end_state` | text | — | Bounded requires an end, open or unknown requires null |
| `transition` | text? | — | Sourced phase-in or changeover explanation |
| `translation_of` | bigint? | FK → `claim.revision_id` | Exact original for a translation, different locale and no cycles |

Require a scope, an issue, and supporting citations before approval. A binding statement requires matching primary evidence and issuer scope. Require ends_on after starts_on when both known. Unknown timing blocks date-specific assertions. Keep future versions private until reviewed for effect.

## claim_issue

A claim's relevance to a rental issue.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `claim_id` | bigint | PK, FK → `claim.revision_id` | Version being classified |
| `issue_id` | bigint | PK, FK → `issue.id` | Applicable question |

Include only reviewed combinations. Multiple issues may share the same wording without copying it.

## claim_scope

An alternative scope for applying a claim.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Scope alternative identity |
| `claim_id` | bigint | FK → `claim.revision_id` | Owning statement |
| `mandate_id` | bigint | FK → `mandate.revision_id` | Dated jurisdiction and area |
| `position` | integer | — | Display order within claim |
| `forum` | text? | — | Court or division when narrower than the mandate |
| `case_type` | text? | — | Required for a case-specific procedure |

Unique (claim_id, position). Each alternative requires compatible authority, time, and geographic evidence. Use another alternative for a materially different set of conditions.

## scope_condition

A required qualification or exception in a scope.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `scope_id` | bigint | PK, FK → `claim_scope.id` | Applicable alternative |
| `position` | integer | PK | Presentation order |
| `dimension` | text | — | Housing type, rental arrangement, program, date, or other reviewed factor |
| `effect` | text | — | Requires or excludes |
| `description` | text | — | Attributed condition in plain language |

All required conditions must hold. A matching exception blocks the conclusion for that alternative. Missing facts are unresolved. Do not evaluate free text as code.

## claim_change

An explicit relationship between claim versions affected by a legal change.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `new_id` | bigint | PK, FK → `claim.revision_id` | New or revising statement |
| `old_id` | bigint | PK, FK → `claim.revision_id` | Prior or competing statement |
| `source_id` | bigint | PK, FK → `source.revision_id` | Supporting instrument version |
| `effect` | text | — | Amends, limits, supersedes, repeals, or conflicts |
| `pinpoint` | text | — | Exact provision supporting this relationship |
| `resolution` | text? | — | Reviewer rationale, unresolved conflict prevents approval |

Require different endpoints and a pinpoint. A change may affect multiple earlier statements. Prohibit cycles of replacement. Record the governing instrument separately from the editorial revision reason.

## publication

An assembled tenant explanation in a given language.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Exact presentation |
| `locale` | text | — | Display language |
| `title` | text | — | Descriptive heading |
| `scope_label` | text | — | Plain summary of the reviewed reach |
| `notice` | text | — | General information and individual help notice |

Require at least 1 reviewed part in the same locale. Check that qualifications remain present and every included statement applies before serving. A removed material part blocks this assembly.

## publication_part

An exact claim in a publication.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `publication_id` | bigint | PK, FK → `publication.revision_id` | Assembled explanation |
| `position` | integer | PK | Reading order |
| `claim_id` | bigint | FK → `claim.revision_id` | Approved passage |

Unique (publication_id, claim_id). Require coherent ordering and current dependencies. A citation change creates a new claim version and requires review of its placements.

## Review boundaries

Reviewers follow [research standards](../legal-research.md) for each edition. Require citations to identify the scope, condition, or passage supported. Preserve contrary evidence and keep the affected conclusion unavailable until resolved. Where several levels of authority apply, retain distinct statements and review their interaction. Do not rank legal authority by geographic specificity.

A former tenant's event can precede the current law. A superseded version remains restricted to editors. If historical guidance is needed, publish a separately approved explanation with a bounded event period. Do not silently return either archived text or a current rule for an earlier event.
