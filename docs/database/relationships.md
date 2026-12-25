# Entity relationships

Each view follows the same [dictionary](dictionary.md). A repeated name denotes the same relation across diagrams. Read from the child on the right toward its parent on the left using the labeled foreign key. The paired bars mean exactly 1, a circle and bar mean 0 or 1, and a circle and fork mean 0 or more. Solid edges participate in child identity. Dotted edges express other references. Constraints on publication can require children that an unpublished draft still lacks.

The shared revision identity is the entry point for staff decisions, provenance, and version history. Each revision must select exactly 1 subtype across the first diagram. The optional edge to each detail table expresses the individual choice. A contact route similarly needs exactly 1 organization or program owner. The labeled compound checks bind search terms to translations and codes to the right release.

## Reviewable subtypes

```mermaid
erDiagram
    revision ||--o| source : "revision_id"
    revision ||--o| organization : "revision_id"
    revision ||--o| program : "revision_id"
    revision ||--o| contact_route : "revision_id"
    revision ||--o| pathway : "revision_id"
    revision ||--o| geo_release : "revision_id"
    revision ||--o| mandate : "revision_id"
    revision ||--o| claim : "revision_id"
    revision ||--o| publication : "revision_id"
```

## Editorial history and evidence

```mermaid
erDiagram
    item |o..o{ item : "merged_into"
    item ||..o{ revision : "item_id"
    revision |o..o| revision : "previous_id"
    actor ||..o{ revision : "author_id"
    revision ||..o{ assignment : "revision_id"
    actor ||..o{ assignment : "owner_id"
    actor ||..o{ assignment : "backup_id"
    revision ||..o{ decision : "revision_id"
    actor ||..o{ decision : "actor_id"
    revision ||..o{ report : "revision_id"
    decision |o..o{ report : "resolution_id"
    revision ||..o{ citation : "revision_id"
    source ||..o{ citation : "source_id"
```

## Geographic identities and authority

```mermaid
erDiagram
    geo_release ||..o{ release_input : "release_id"
    source ||..o{ release_input : "source_id"
    place ||..o{ area : "place_id"
    geo_release ||..o{ area : "release_id"
    release_input ||..o{ area : "input_id"
    area ||--o{ area_code : "area_id"
    geo_release ||..o{ area_code : "release_id"
    area ||--o{ area_alias : "area_id"
    area ||--o{ area_relation : "origin_id"
    area ||--o{ area_relation : "target_id"
    source ||..o{ area_relation : "source_id"
    jurisdiction ||..o{ mandate : "jurisdiction_id"
    area ||..o{ mandate : "area_id"
    area ||--o{ area_code : "id and release_id consistency"
```

## Catalog and classifications

```mermaid
erDiagram
    issue_group ||..o{ issue : "group_id"
    issue ||..o{ issue_slug : "issue_id"
    issue ||--o{ issue_text : "issue_id"
    actor |o..o{ issue_text : "reviewer_id"
    issue ||--o{ issue_term : "issue_id"
    actor |o..o{ issue_term : "reviewer_id"
    issue ||--o{ issue_link : "from_id"
    issue ||--o{ issue_link : "to_id"
    issue_text ||--o{ issue_term : "issue_id and locale"
```

## Legal evidence and scope

```mermaid
erDiagram
    source ||--o{ source_scope : "source_id"
    jurisdiction ||--o{ source_scope : "jurisdiction_id"
    claim |o..o{ claim : "translation_of"
    claim ||--o{ claim_issue : "claim_id"
    issue ||--o{ claim_issue : "issue_id"
    claim ||..o{ claim_scope : "claim_id"
    mandate ||..o{ claim_scope : "mandate_id"
    claim_scope ||--o{ scope_condition : "scope_id"
    claim ||--o{ claim_change : "new_id"
    claim ||--o{ claim_change : "old_id"
    source ||--o{ claim_change : "source_id"
    publication ||--o{ publication_part : "publication_id"
    claim ||..o{ publication_part : "claim_id"
```

## Operators and service reach

```mermaid
erDiagram
    organization |o..o{ organization : "parent_id"
    organization ||--o{ organization_alias : "organization_id"
    program ||--o{ program_operator : "program_id"
    organization ||--o{ program_operator : "organization_id"
    program ||--o{ program_service : "program_id"
    service_type ||--o{ program_service : "service_id"
    program ||--o{ program_issue : "program_id"
    issue ||--o{ program_issue : "issue_id"
    program ||..o{ service_area : "program_id"
    area ||..o{ service_area : "area_id"
    program ||..o{ criterion : "program_id"
```

## Contacts and pathways

```mermaid
erDiagram
    organization |o..o{ contact_route : "organization_id"
    program |o..o{ contact_route : "program_id"
    area |o..o{ contact_route : "office_area_id"
    contact_route ||--o{ route_feature : "route_id"
    pathway ||--o{ pathway_issue : "pathway_id"
    issue ||--o{ pathway_issue : "issue_id"
    pathway ||--o{ pathway_step : "pathway_id"
    contact_route ||..o{ pathway_step : "route_id"
    publication ||--o{ publication_pathway : "publication_id"
    pathway ||--o{ publication_pathway : "pathway_id"
```

## Reading the joins without a diagram

- [Geography](geography.md) follows a durable place into at least 1 role per release. Relations between areas represent overlap and historical succession. A mandate links an authority to a reviewed area.
- [Legal content](legal.md) connects issues to claim revisions through claim_issue. Each claim reaches source editions through its common revision and citation rows. Publications order their claims through publication_part.
- [Services](directory.md) connect organization and program versions through program_operator. Program issues, services, criteria, and areas are independent sets. A referral step selects a contact route, which determines the program. A publication can offer multiple pathways.
- To check the impact of a changed source, follow citation back to revision, inspect its subtype, and walk back through dependent joins. Also check direct evidence references in geography and claim changes. A history edge to an earlier revision is not a requirement to republish that revision.
