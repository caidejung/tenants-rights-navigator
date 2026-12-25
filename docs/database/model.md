# Proposed PostgreSQL model

A renter can select a county even when there is no local article or confirmed referral. Evaluate each question independently. Which places can the tenant identify? Which statements have current authority here? Which services accept inquiries from this area?

This is a logical design for the [proposed architecture](../architecture.md). The [implemented models](../../navigator/models.py) and [migrations](../../migrations/versions) are the source of truth for the current database. The full dictionary and diagrams describe the intended system.

## Milestone differences

- The prototype uses stable group and issue codes directly as keys. English labels and examples live on the issue. Terms and directed links are normalized. Translation review and slug history remain pending.
- Geographic keys combine release and code. The county parent FK stays inside that release. The state and county layers are the only supported roles. There is no claim of continuity between releases or an inferred legal mandate.
- Organizations and programs have separate keys. Programs join to multiple issues and areas. The current intake accepts a single operator and public web route. The reviewed directory needs independent route versions, multiple operators, exclusions, and evidence associations before publication.
- Review history currently belongs only to a program key and check time. The general revision, claim, evidence, and editorial decision tables have not been built. There is no public intake or tenant persistence.

## What each row represents

| Domain | Durable identity | Facts that change independently |
| --- | --- | --- |
| Navigation | Issue and browse group | Names, former slugs, localized search terms, and directed links |
| Recognition | Place | Roles, codes, names, and intersections in a particular geographic release |
| Authority | Jurisdiction | Evidence of authority for a subject, area, and period |
| Law | Claim and publication | Text, conditions, dates, citations, and ordered selections of exact claim versions |
| Evidence | Source | Specific editions or confirmations, retrieval details, and cited passages |
| Directory | Organization, program, and contact route | Operators, activities, service territories, eligibility terms, and access options |
| Referral | Pathway | Ordered destinations and reasons for directing a tenant to them |
| Oversight | Staff actor and reviewable item | Immutable revisions, dated decisions, reports, and assignment history |

Use typed relational joins for repeated facts. Never store lists of issues, sources, or counties inside a text field. Child rows that belong to a revision freeze with it. An independent change to a child requires a replacement revision of its owner. In particular, a change to eligibility creates a program revision, while a disconnected phone can withdraw a route independently.

## Identity and time

Give each reviewable item a permanent identity, a kind, and numbered revisions. Each revision has exactly 1 matching detail row for its kind. A common revision key lets evidence and decisions use real foreign keys without an unconstrained table name and row number. This adds joins and requires a deferred subtype check. Separate review tables per domain would duplicate approval rules and complicate withdrawals.

Keep effective time, evidence retrieval, and editorial decisions separate. Preserve previous versions even after replacement. Use half-open intervals, including the start and excluding the end. Unknown dates require explicit handling before publication. An absent end alone cannot prove ongoing effect. Store local legal dates as dates and operational deadlines as instants. Never infer a legal event date from a server timestamp.

## Read and write boundaries

1. Resolve confirmed places against the promoted release. Follow evidenced authority links for legal material and independently check inclusion and exclusion for services. A name, shared code, or nearby office cannot establish either result.
2. Match issues through junctions, preserving the reason for each match. Display only current approved versions with valid dependencies. Deduplicate offerings by program identity after validating their individual routes. Count [verified offerings](../resource-verification.md) separately from organization and territory counts.
3. Apply [legal scope](../legal-information.md) to the event in question. Leave unresolved facts visible as conditions. Keep optional answers in memory, outside this model. No tenant accounts, searches, case files, or screening histories belong here.
4. During approval, lock the affected identity, recheck the submitted version and dependencies, and record the decision atomically. Serialize concurrent changes to dependencies in stable identity order. Reject stale approvals. At read time, recheck expiration and withdrawal even if a queued review or cache refresh has not run.

## Design limits

Normalize independently maintained facts. Keep explanatory wording and provider conditions that cannot be compared safely as attributed prose. A universal rule engine would obscure exceptions. A single document per area would duplicate shared programs and make corrections hard to propagate. A separate schema per state would make national reconciliation and cross-border referrals harder.

Start with a shared PostgreSQL database. Keep content releases, geographic releases, and schema migrations independent. Decide partitioning, spatial storage, and search infrastructure only after measuring workloads. No derived result may be the sole record of verification.
