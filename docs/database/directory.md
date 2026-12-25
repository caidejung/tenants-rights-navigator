# Assistance and referral dictionary

Use the [common dictionary rules](dictionary.md), [area versions](geography.md), and [issue and publication keys](legal.md). The permanent item ID identifies an organization, program, route, or pathway across revisions. References below deliberately pin the exact submitted version. Count distinct program items under the [verification policy](../resource-verification.md).

## organization

An approved or proposed description of a provider.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Organization version |
| `name` | text | — | Official display name |
| `kind` | text | — | Legal aid, agency, court, nonprofit, advocacy, mediation, or other reviewed provider |
| `website` | text? | — | Official provider URL |
| `parent_id` | bigint? | FK → `organization.revision_id` | Supervising organization if confirmed |

Require an official link, identity evidence, and a public contact before listing the provider. A shared phone, address, or name cannot establish identity. Check parent links for cycles across item identities.

## organization_alias

A name used to find a provider.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `organization_id` | bigint | PK, FK → `organization.revision_id` | Provider version |
| `alias` | text | PK | Alternate public name |

Allow several providers to share a name. Preserve historical names during duplicate review.

## program

A service offering with its own eligibility and intake terms.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Program version |
| `title` | text | — | Public program name |
| `description` | text | — | Service and limits in plain language |
| `url` | text? | — | Official offering page |
| `cost` | text? | — | Published fees or explicit no-cost statement |
| `application` | text? | — | How to apply without collecting documents here |
| `documents` | text? | — | Provider's published documentation instructions |
| `intake` | text | — | Accepting inquiries, paused, closed, or unknown |
| `opens_at` | timestamptz? | — | Confirmed opening instant |
| `closes_at` | timestamptz? | — | Exclusive intake cutoff |
| `zone` | text? | — | Required for a timed application window |
| `criteria_state` | text | — | Documented, partial, unknown, or explicitly unrestricted |

Require operator, source, area, issue, service type, safe route, application steps, and official link before publication. Require closes_at after opens_at when both known. Do not infer current intake from missing dates. Hold paused or closed offerings out of active matches.

## program_operator

An organization's role in a service.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `program_id` | bigint | PK, FK → `program.revision_id` | Administered offering |
| `organization_id` | bigint | PK, FK → `organization.revision_id` | Confirmed operator |
| `role` | text | PK | Lead, joint operator, or intake partner |

Require at least 1 accountable operator. Additional partners do not multiply program counts. Verify each identity independently.

## service_type

A reusable directory filter independent of issue categories.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Service type identity |
| `code` | text | — | Stable lowercase filter identifier |
| `label` | text | — | Plain description of what the provider does |

Unique code. Keep existing assignments intact when relabeling a service.

## program_service

A service type available from this program.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `program_id` | bigint | PK, FK → `program.revision_id` | Offering |
| `service_id` | bigint | PK, FK → `service_type.id` | Confirmed type |

Require evidence for each advertised service. Do not infer representation from advice or referral alone.

## program_issue

A supported rental question.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `program_id` | bigint | PK, FK → `program.revision_id` | Relevant offering |
| `issue_id` | bigint | PK, FK → `issue.id` | Supported rental issue |
| `fit` | text | — | Direct or general |

Require evidence for each link. Broader assistance must remain distinguishable from a direct match.

## service_area

An inclusion or exclusion for an offering on a specific geographic basis.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Territory rule identity |
| `program_id` | bigint | FK → `program.revision_id` | Offering being assessed |
| `area_id` | bigint | FK → `area.id` | Exact area version |
| `basis` | text | — | Rental, residence, or in-person service territory |
| `effect` | text | — | Include or exclude |
| `extent` | text | — | Whole or partial |
| `limits` | text? | — | Provider wording on exceptions or remote reach |

Unique (program_id, area_id, basis). Require cited provider evidence for each row. Resolve conflicting rules before release. A partial rule needs a boundary explanation and cannot support a whole-area assertion.

## criterion

A provider condition in an alternative set of requirements.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `id` | bigint | PK | Condition identity |
| `program_id` | bigint | FK → `program.revision_id` | Offering version |
| `alternative` | integer | — | Positive group number, any complete group can align |
| `position` | integer | — | Ordered condition within a group, all conditions must align |
| `factor` | text | — | Reviewed comparison dimension or guidance-only category |
| `wording` | text | — | Provider term in plain language |
| `comparison` | text | — | Below, at most, equal, at least, above, or manual |
| `threshold` | numeric? | — | Finite value required only for numeric comparisons |
| `unit` | text? | — | Comparison unit required with threshold |
| `period` | text? | — | Required when the unit depends on a time interval |
| `exception` | text? | — | Published limitation requiring separate evaluation |
| `starts_on` | date? | — | First applicable day if established |
| `ends_on` | date? | — | Exclusive end after start when bounded |

Unique (program_id, alternative, position). Documented criteria require rows. Unknown or explicitly unrestricted criteria forbid rows and the latter requires evidence. Keep partial criteria visibly incomplete. Require a pinpoint citation for each term and its effective dates.

## contact_route

A separately reviewable public contact method.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Route version |
| `organization_id` | bigint? | FK → `organization.revision_id` | Owner for general contact |
| `program_id` | bigint? | FK → `program.revision_id` | Owner for program intake |
| `channel` | text | — | Voice, text, email, web, relay, or walk-in |
| `destination` | text | — | Reviewed public number, mailbox, URL, or office address |
| `instructions` | text? | — | Booking or access steps |
| `hours` | text? | — | Published availability wording |
| `zone` | text? | — | Required for scheduled hours |
| `remote_limits` | text? | — | Geographic or contact restrictions |
| `office_area_id` | bigint? | FK → `area.id` | Public office area for display, never proof of service |

Exactly 1 owner FK must be present. A program route belongs to a specific program version. A provider's general contact never becomes program intake by inference. Validate destination by channel. Never expose a confidential site. Confirm route-specific restrictions before referral.

## route_feature

A language or accessibility observation for a route.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `route_id` | bigint | PK, FK → `contact_route.revision_id` | Exact contact version |
| `kind` | text | PK | Language, interpreter, format, or physical access |
| `code` | text | PK | Language tag or controlled feature name |
| `status` | text | — | Confirmed, unavailable, unknown, or inapplicable |
| `detail` | text? | — | Evidence summary or reason required for inapplicability |

Require confirmation for positive filters. Omission means unknown. Never infer support for every route of the program.

## pathway

An ordered set of referral choices for a tenant goal.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `revision_id` | bigint | PK, FK → `revision.id` | Pathway version |
| `goal` | text | — | Specific question or next action |
| `locale` | text | — | Display language |
| `urgent` | boolean | — | Whether reviewed for urgent access |

Require at least 1 issue and 1 usable destination. An urgent pathway requires a confirmed fallback. Recheck every destination independently when a dependency changes.

## pathway_issue

A reason to offer the pathway.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `pathway_id` | bigint | PK, FK → `pathway.revision_id` | Reviewed referral sequence |
| `issue_id` | bigint | PK, FK → `issue.id` | Applicable issue |

Multiple issues may share a pathway. Each match still requires confirmation of the destination's own program scope.

## pathway_step

An ordered referral destination.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `pathway_id` | bigint | PK, FK → `pathway.revision_id` | Owning referral sequence |
| `position` | integer | PK | Positive reading order |
| `route_id` | bigint | FK → `contact_route.revision_id` | Approved intake route |
| `purpose` | text | — | Reason for this contact |
| `role` | text | — | Primary, required follow-up, or fallback |

Unique (pathway_id, route_id). Require program-owned routes. Check the referenced program, operator, issue fit, area, and contact before display. Never skip a required step and leave misleading instructions.

## publication_pathway

A referral attached to a reviewed explanation.

| Attribute | PostgreSQL type | Keys | Meaning and validation |
| --- | --- | --- | --- |
| `publication_id` | bigint | PK, FK → `publication.revision_id` | Guidance version |
| `pathway_id` | bigint | PK, FK → `pathway.revision_id` | Exact referral version |
| `position` | integer | — | Presentation order |

Unique (publication_id, position). Require compatible languages and a shared issue. Never let a referral imply a legal determination.

## Coverage and eligibility decisions

Use an evidenced inclusion covering the confirmed rental area. Reject matching exclusions, including narrower exclusions within a broader inclusion. If the selection could overlap an exception, request a narrower voluntary choice or omit the match. Require coverage throughout an area before claiming complete reach. Resolve different residence conditions separately as eligibility criteria. An office or in-person territory cannot substitute for a rental match.

Do not store tenant answers. Compare only compatible units and periods. A missing answer, unknown source date that matters, incomplete criterion, manual comparison, or unresolved exception yields uncertainty. When every term of a complete alternative aligns, report a possible fit. Report a possible conflict only if all alternatives are complete and each has a confirmed conflict. Otherwise explain the unknowns. Keep contacts available in all cases, and leave decisions to providers.

A new program version needs freshly bound contact versions before publication. This costs additional review but prevents stale intake instructions from following changed criteria. If only a route changes, recheck paths using it and preserve unaffected routes. Treat publication links as part of the publication revision. Stage related replacements together so approval cannot expose a half-updated chain.
