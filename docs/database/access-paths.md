# Indexing and query design

These are candidates for the first measured implementation of the [relational model](model.md). There is no workload, execution plan, or performance result yet.

## Spend indexes on identifiable tasks

Start with the unique and primary keys in the dictionaries. PostgreSQL supplies indexes for those constraints but does not automatically index the referencing side of foreign keys. Review the [constraint documentation](https://www.postgresql.org/docs/current/ddl-constraints.html) and [multicolumn index guidance](https://www.postgresql.org/docs/current/indexes-multicolumn.html) before duplicating a leading key. Prefer B-tree indexes for the equality and range paths below.

| Task | Candidate access path in key order | Reason and limitation |
| --- | --- | --- |
| Select a release and code | Reuse area_code (release_id, scheme, code) | Distinguish namespaces and preserve leading zeros |
| Resolve a name | area (release_id, official_name) and area_alias (alias, locale, area_id) | Keep all ambiguous candidates. Consider a consistently normalized expression only if actual lookup requires it. |
| Find containing areas | area_relation (target_id, relation, origin_id) | Reverse the existing origin-first primary key. Inspect overlaps in both directions. |
| Find relevant statements | claim_issue (issue_id, claim_id), mandate (area_id, jurisdiction_id), and claim_scope (mandate_id, claim_id) | Intersect candidates by issue and reviewed scope before selecting versions |
| Browse assistance | program_issue (issue_id, program_id), program_service (service_id, program_id), and service_area (area_id, basis, program_id) | Filter independently to avoid multiplying programs by their service and area counts |
| Follow an operator or contact | program_operator (organization_id, program_id) and contact_route (program_id, channel) | Support reverse operator lookup and route selection for a program |
| Check access options | route_feature (kind, code, route_id) for confirmed rows | Add only if language and access filters are selective. Preserve unknowns outside confirmed filters. |
| Read a revision and decisions | Reuse revision (item_id, number) and decision (revision_id, sequence) | Read latest relevant events by category. A later audit event cannot itself imply approval. |
| Find reviews due | decision (next_check, revision_id) for verification rows and report (revision_id, received_at) for unresolved reports | Discard superseded checks and compare live cutoffs at read time |
| Trace a correction | citation (source_id, revision_id), publication_part (claim_id, publication_id), pathway_step (route_id, pathway_id), and publication_pathway (pathway_id, publication_id) | Start at the changed version. Inspect direct authority, change, and geographic evidence dependencies too. |

The canonical slug constraint is mandatory for integrity. Other [partial indexes](https://www.postgresql.org/docs/current/indexes-partial.html) are optional. Use stable predicates on stored states, such as unresolved reports. Do not put the advancing clock or approval in another relation into a partial index predicate. Evaluate expiry, source currency, exclusions, and successful approval as part of the read. Check foreign keys used by withdrawals and bulk reconciliation even if they are infrequent in public traffic.

## Search and ranking

1. Resolve selected locations and topics without saving a search history. Preserve unsupported, ambiguous, and unavailable states. Filter by active release, current verification, applicable area, service type, and explicit access needs before ranking. Evaluate exclusions even if the candidate matched an inclusion first.
2. Keep separate sets of matching programs, usable routes, and issue reasons. Use existence checks for filters. Ensure multiple required route features hold on the same route. Aggregate by durable program ID without inflating rank for offices, synonyms, citations, or service territories.
3. Start with reviewed labels, aliases, exact identifiers, and issue terms. Compare direct matches with broader referrals under R22 and R23. Use a stable final tie-breaker on program identity. Eligibility uncertainty cannot exclude a geographic match.
4. If measurements justify full-text search, consider a language-specific tsvector and GIN index following [PostgreSQL text search guidance](https://www.postgresql.org/docs/current/textsearch-indexes.html). Evaluate title and reviewed terms separately from description matches. Keep accent handling and language fallback explicit. A derived document spanning relations needs a rebuild and withdrawal policy. Rejoin current evidence before exposing snippets or counts.

Start geographic filtering with verified area relationships. Consider PostGIS only if reviewed polygons, partial intersections, or optional distance ordering justify spatial queries. Require a suitable coordinate system, provenance, licensed boundary and public office data, and consistent units first. Test estimates from a selected locality center only within equally relevant covered services. Label estimates and order unknown distances last. Never infer authority or eligibility from proximity.

## Evidence before optimization

Use controlled workloads for duplicate names, sparse rural results, overlapping territories, broad national providers, and high numbers of old versions. Include expired evidence, urgent withdrawals, and simultaneous edits. Confirm identical eligible sets and stable ordering before comparing [query plans](https://www.postgresql.org/docs/current/using-explain.html), rows scanned, latency distributions, storage, write overhead, and review queue delay. Use isolated test data for executing plans. Retain the fixed synonym set and top 5 evaluation in [traceability](../traceability.md). Never substitute speed for correct scope.
