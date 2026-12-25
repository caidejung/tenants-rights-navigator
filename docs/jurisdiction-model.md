# How location should shape tenant guidance

The proposed unit of coverage is an [issue](rental-issues.md), a jurisdiction, and a type of help at a particular time. “We have a referral for repairs here” says nothing about whether a local repair rule has been reviewed. Track explanations, court procedures, and referrals independently. Nothing in this model grants publication approval.

Recognition under R43 extends to every county and county equivalent in all 50 states and the District of Columbia. A recognized area may have neither verified guidance nor verified assistance. Report each gap independently.

## Representing places and authority

Give each proposed jurisdiction a permanent K identifier, official name, government type, display level, aliases, and dated references to boundary sources and external geographic codes. Keep name and boundary history. A reused name must never silently inherit past content. When a boundary changes, flag affected relationships, guidance, and service areas for review before reusing them.

Represent containment, partial overlap, and authority over a subject as separate, sourced relationships with effective dates. A municipality may intersect multiple counties. The [Census Bureau geography glossary](https://www.census.gov/programs-surveys/geography/about/glossary.html) distinguishes incorporated places from statistical areas and describes cross-county places. Verify legal boundaries with the relevant government before publishing. A statistical place can aid lookup without becoming a legal jurisdiction.

Allow an unincorporated location without a city, a government with several roles, and a court district with its own service map. Do not force a county between every state and city. Use a shared identity for an authority acting in multiple roles. Keep distinct authorities separate even when their boundaries coincide. Require dedicated authority and scope review before adding tribal, territorial, or other governance arrangements outside the proposed inventory.

## Resolving the rental location

Ask where the rental is or was, even when the tenant has moved. Accept manual selection, show the chosen scope above results, and allow corrections without losing the issue. Keep raw inputs out of persistent storage and referral links. Neither a precise address nor device location should be required (R03, R07, R37–R39).

| Input or exception | Proposed response | Example journey |
| --- | --- | --- |
| No place or only a state | Allow browsing and show reviewed national information, adding confirmed statewide material only when the state is known | J17 |
| Duplicate name or postal code | Show candidate names, types, and containing areas for confirmation. Retain only independently confirmed levels if skipped. | J03 |
| Municipality spans counties | Keep confirmed citywide guidance. Suppress county matches initially. Under R12, add only the independently confirmed county. | J13 |
| New choice conflicts with a prior choice | Clear incompatible selections and stale results, explain the conflict, and let the tenant correct either choice | J04 |
| Unsupported local area | Name the missing level and offer confirmed broader matches or a location edit | J15 |
| Failed location lookup | Label the failure, preserve choices for retry, and keep manual browsing available | J01 |
| Court named on paperwork | Let the tenant find that court directly and check its own instructions. Never infer the correct venue from proximity. | J22 |

The Census Bureau describes [ZIP Code Tabulation Areas](https://www.census.gov/programs-surveys/geography/guidance/geo-areas/zctas.html) as generalized representations of postal data. Use postal input for suggestions only. If a boundary cannot be resolved without more personal information, leave it unresolved (R08–R12).

## Connecting issues to evidence and services

| Relationship | Evidence and publication rule |
| --- | --- |
| Issue to guidance | An issue can have multiple explanations by place, period, property type, and rental arrangement. Reuse a passage across issues only where each use has been reviewed. |
| Claim to source | Record the issuing body, title, link, pinpoint section, scope, effective period if known, reviewer, review date, and next check. Link every claim to its supporting version and track all claims affected by a revision. |
| Court to procedure | Confirm case type, court territory, current form or instructions, and access route with the court. A jurisdiction label alone cannot establish venue. |
| Organization to service | Separate each offering and its verified intake routes from the organization's office locations. Record included areas, exclusions, any remote limits, and provider evidence per offering. |
| Service to eligibility | Attach dated provider criteria to the specific offering. Separate the rental location from any current residence condition. Describe unknowns, allow skipped answers, and leave the decision to intake. |
| Issue to referral | Link each issue and tenant goal to eligible service types, then check current verification and geographic fit. Explain why the route appears, how to make contact, and which criteria remain uncertain. |

An office inside a city might exclude that city from an offering. A remote service outside the city might explicitly cover it. Exclude the former and allow the latter only with provider evidence. With partial location input, require confirmed service throughout the selected area or ask for a narrower choice. Never use distance to decide coverage. Keep unconfirmed geographic matches out of results even when eligibility screening is optional (R13–R24).

## Handling overlaps and gaps

For a rent increase (I01), offer the local rent limits question (I44) separately. Display reviewed federal, state, county, and municipal information under the issuing level only where its own scope matches. Show exceptions and effective dates alongside the relevant passage. Never select a controlling rule by geographic specificity alone. If sources conflict or the relevant period is uncertain, withhold the affected conclusion and any calculated date, flag it for review, and offer verified individual help (R25–R29).

For mold and a threat after a complaint (J08), let the tenant move between I22 and I43. Preserve separate evidence and unknowns even when a provider serves both. Under R06, show the same offering once with both reasons. Retain distinct routes when intake differs. Keep urgent help independent of the issue selection (R05).

| Editorial state for a type of help | Tenant experience |
| --- | --- |
| Unresearched or under review | State that local information has not been verified. Offer broader reviewed material with its actual scope. |
| Reviewed and approved | Publish only within the supported scope and review period. Show the source and last review date. |
| Expired, withdrawn, or disputed | Suppress affected content from search, saved links, and new print views. Keep unrelated approved options. Queue a new review. |
| No verified alternative | Say that no verified match is available here. Offer another topic, location, or directory search without implying that no rights or help exist. |

Only authorized reviewers should change publication state. Log the editor, version, and action. Recheck related claims and referral paths after a source change, and require a new approval before restoring withdrawn material (R28–R30, R40–R42).
