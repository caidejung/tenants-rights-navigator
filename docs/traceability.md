# Requirements and acceptance planning

Use the [journeys](tenant-journeys.md) to choose a task, then look up each linked [requirement](product-requirements.md) below. The requirement supplies the pass criteria, priority, and phase. Journey references show who would be affected, including when the check itself requires editorial access.

Each row pairs related acceptance checks. Append A or B to the test ID to identify the column, so T03B checks a location correction against R03. The evidence map below identifies the subset exercised locally. Use controlled examples without real tenant data. Record the build, inputs, expected and observed results, environment, and supporting evidence for each future run.

## Dependencies and exceptional cases

- Establish reviewed jurisdiction boundaries and service areas before matching. If a boundary is ambiguous, fall back to the confirmed level. Require explicit county confirmation in split cities.
- Apply review status and geographic exclusions before ranking. Use a fixed, versioned query set with independently reviewed expected results. For R22, divide queries with a designated result in the top 5 by all evaluated queries. Count empty results as misses and report the query count alongside the rate.
- Verify contact routes independently of topic coverage. If no verified route exists, explain the gap and offer another search. Never substitute an unchecked number, even in urgent help. Resolve gaps in urgent coverage before launching the affected path.
- Keep browsing available if screening or distance data is unavailable. Require reviewed provider criteria before screening and a known locality center before estimating distance.
- Retry failed searches with the current choices only while the session remains active. Clearing the session takes precedence over retries, including delayed responses. A printed page remains outside the app's control.
- Apply accessibility, anonymous access, and privacy checks to every released path. Run screening-specific variants when screening is introduced. Recheck affected journeys after changes to coverage, content, or ranking.

## Planned acceptance checks

| Requirement | Journeys | Test ID | A | B |
| --- | --- | --- | --- | --- |
| R01 | J04, J05 | T01 | Open home and reach each destination directly | Skip intake and open the directory without a redirect |
| R02 | J05, J25 | T02 | Inspect every topic for a label and example | Select unsure and browse without choosing a category |
| R03 | J04, J08 | T03 | Change the topic and retain the area | Correct the area and remove results for the previous location |
| R04 | J04, J05, J11, J19 | T04 | Open each supported path and check every required plan element | Remove the reviewed explanation and verify the gap replaces the plan |
| R05 | J06, J09, J21 | T05 | Open urgent help directly from home and guidance | Repeat from empty results with no intake answers |
| R06 | J08 | T06 | Choose 2 topics with 1 shared provider and count 1 referral | Remove a topic and retain the shared provider for the other |
| R07 | J03, J04 | T07 | Deny location access and choose a rental town manually | Select a former home and check that the current location never overrides it |
| R08 | J03, J13 | T08 | Enter a shared name and compare the candidate areas | Leave the choice unresolved and check that neither local set appears |
| R09 | J03, J13, J17 | T09 | Select only a state and inspect the permitted levels | Clear the state and verify national browsing remains available |
| R10 | J03, J15, J22 | T10 | Inspect the applicable jurisdiction labels and repeat without a county authority | Include a neighboring city in the data and check its exclusion |
| R11 | J06, J10, J15, J25 | T11 | Enter an unsupported town and find a labeled broader option | Remove broader matches and verify the gap and edit option remain |
| R12 | J13 | T12 | Confirm the county and check city and county results together | Leave the county unknown and check that both county sets stay hidden |
| R13 | J01, J05, J07, J23 | T13 | Find a covered active provider by name and by service | Search for a withdrawn name and verify it is absent |
| R14 | J01, J10, J14 | T14 | Apply area and service filters to mixed records and inspect every match | Clear each filter in turn and check the remaining constraint |
| R15 | J07, J14, J18, J24 | T15 | Compare all visible referral fields with the reviewed record | Remove criteria and verify an explicit unknown label |
| R16 | J10, J20 | T16 | Narrow a query to 0 matches and inspect the active constraints | Relax the service filter and check the rental area stays fixed |
| R17 | J01, J06, J14, J18, J20 | T17 | Check labels for phone, web, and walk-in routes | Remove a route and check for stale actions |
| R18 | J18, J20 | T18 | Select a language and contact method and inspect both attributes | Mark language support unknown and verify separation from confirmed matches |
| R19 | J02 | T19 | Follow the criterion citation and find the provider confirmation prompt | Withhold the source and verify the summary cannot promise acceptance or appear as verified |
| R20 | J02 | T20 | Skip each question and return to the unfiltered provider list for that area and topic | Exit midway and compare directory choices with the pre-screening state |
| R21 | J02 | T21 | Use aligned answers and inspect the cited criterion and contact option | Repeat with conflicting and missing answers and check for uncertainty and continued access |
| R22 | J07 | T22 | Run both terms of every reviewed pair and record the first relevant rank | Move the designated result to position 6 and verify the evaluation flags the miss |
| R23 | J07, J25 | T23 | Repeat a mixed query and compare the ordered identifiers and topic ranks | Add an out-of-area exact match and verify exclusion |
| R24 | J14 | T24 | Sort equally relevant offices and check estimates against Census place reference distances | Include an unknown distance and verify it appears last |
| R25 | J11, J15, J19, J21 | T25 | Inspect scope, limits, and referral on each guidance page | Check the print view for the same limits and absence of promises |
| R26 | J08, J11, J15, J22 | T26 | Compare each citation with the claim and its geographic scope | Remove each required field in turn, then substitute a summary for primary authority and expect rejection |
| R27 | J21 | T27 | Inspect guidance with consistent reviewed timing information against its source | Use absent and conflicting timing sources and verify no generated date and a contact where available |
| R28 | J23, J24 | T28 | Publish a fully reviewed example and verify all public views | Withhold approval, change the approved version, or omit a review field and verify exclusion across public views |
| R29 | J22, J23, J24 | T29 | Advance the review clock to the cutoff and check suppression and review queue | Withdraw early and confirm alternatives survive on direct and search paths |
| R30 | J23 | T30 | Report a broken number and check the version and reason in review | Revise the record before disposition and verify the report stays linked to the old version |
| R31 | J17 | T31 | Complete every core task using only the keyboard and inspect focus order | Open and close filters and verify focus remains visible and can leave |
| R32 | J17 | T32 | Listen for labels and refreshed counts during a search | Submit an invalid place and check that its error is announced with the field |
| R33 | J06, J19 | T33 | Complete the core paths at 320 CSS pixels without horizontal scrolling | Repeat at 200% text size with long names and inspect for clipping |
| R34 | J17, J19 | T34 | Record manual and automated evidence by applicable criterion for each launch task | Repeat for error and recovery states and block approval on any failure |
| R35 | J01 | T35 | Disconnect during search and retry with the original choices | Fail a subsequent query and verify prior matches and empty-result messages do not replace the error |
| R36 | J12, J22 | T36 | Inspect grayscale output for complete sources, scope, dates, and contacts | Print after screening and check for exposed answers and interactive controls |
| R37 | J09, J12, J16, J23 | T37 | Complete each public path while signed out and denying device permissions | Leave personal fields blank and verify no upload or address gate |
| R38 | J16 | T38 | Trace a unique query through URLs, storage, logs, analytics, and referral traffic and expect no copies | Repeat with a screening answer after exiting midway |
| R39 | J09, J12, J16 | T39 | Clear a completed search and reload to confirm an empty session | Navigate back after clearing and inspect both restored state and the history warning |
| R40 | J24 | T40 | Publish and withdraw as an editor and inspect actor, time, and version | Repeat both operations anonymously and as a reader and compare unchanged records |
| R41 | J24 | T41 | Preview and publish plain text containing markup and verify inert display in every view | Submit an executable link scheme and verify rejection before publication |
| R42 | J25 | T42 | Add linked example records and check browsing and matching without code edits | Remove the examples and verify no dangling public referrals |
| R43 | J25 | T43 | Reconcile the national release against selectable county and equivalent identities and report missing or duplicated matches | Retain a recognized location with legal evidence only, service evidence only, and neither, checking the gaps independently |

## Issue and location examples for the existing checks

Use the [issue catalog](rental-issues.md) and [location rules](jurisdiction-model.md) to vary the checks above. The [coverage inventory](coverage-strategy.md) supplies proposed locations for planning only. Use controlled data for all tests. A K reference identifies a geographic context to exercise, never a claim that a service or rule exists there. Each T number refers to the corresponding R number and its existing checks.

These examples include all journeys. Some journeys describe a general task that can be tried with a specific topic, such as checking a saved referral. The catalog marks indirect parallels with a tilde. Before treating those issues as directly covered, add a dedicated scenario or document why the existing journey covers the distinct task.

| Journey | Issue | Geographic decision or failure to exercise | Checks |
| --- | --- | --- | --- |
| J01 | I02 | Retain the confirmed service area when a request fails | T14, T35 |
| J02 | I02 | Keep a geographically matched provider visible when income is unknown | T19, T21 |
| J03 | I01 | In phase A, keep K02 and withhold unconfirmed municipal results | T08, T09 |
| J04 | I17 | Switch from K05 to the former rental in K04 without losing the topic | T03, T07 |
| J05 | I04 | Browse unclear charges without selecting a place | T01, T02 |
| J06 | I19 | Preserve urgent access despite a municipal coverage gap | T05, T11 |
| J07 | I21, I26 | Exclude a nearby out-of-area provider when searching for repairs in K04 | T22, T23 |
| J08 | I22, I43 | Keep separate scope labels for a joint search in the same city | T06, T26 |
| J09 | I49 | Allow urgent access before location selection and clear the session | T05, T39 |
| J10 | I07 | Preserve the rural rental area after removing a service filter | T14, T16 |
| J11 | I12 | Check the issuing authority independently in K02 and K20 | T25, T26 |
| J12 | I11 | Print the former rental area and clear the library session | T36, T39 |
| J13 | I10 | Use a controlled split-city example outside the inventory and withhold uncertain county matches | T08, T12 |
| J14 | I13 | Order covered mediation offices only after confirming the service area | T14, T24 |
| J15 | I44 | Keep the gap visible when statewide information exists without a municipal review | T10, T11 |
| J16 | I31 | Check referral traffic and browser history after a location search | T38, T39 |
| J17 | I39 | Announce a rejected place and allow state-only results | T09, T32 |
| J18 | I38 | Confirm language support for the selected area and service | T15, T18 |
| J19 | I30 | Keep the jurisdiction and help route readable under magnification | T25, T33 |
| J20 | I25 | Check for written intake within confirmed coverage | T17, T18 |
| J21 | I48 | Withhold timing claims when local and broader sources conflict | T05, T27 |
| J22 | I54 | Verify the selected court separately from K03 and retire stale instructions | T10, T29 |
| J23 | I23 | Report an invalid contact without losing area restrictions | T29, T30 |
| J24 | I27 | Open a withdrawn municipal referral and check that no stale contact appears | T28, T29 |
| J25 | I47 | Add a proposed area with no local listing and retain broader matches | T11, T42, T43 |

For the phase A pilot, repeat J03, J04, and J07 with K04 confirmed and each of K01–K04 independently missing from the reviewed materials. Check scope labels and gaps with T10 and T11. For phase B, vary K04–K07 to separate city changes from county changes. For phase C, use K08–K19 in stages, including the shared Camden name. For phase D, compare K20–K24 with K02 and check that no New Jersey content appears solely because an issue ID matches. Apply T26, T28, and T29 across phases.

## Governance checks across the proposed architecture

These are variations on existing checks. They do not increase the scenario count. Use controlled inputs only. Record the tested version, expected and observed visibility, and sanitized evidence. A passing behavior check cannot verify an actual provider or legal conclusion.

| Policy | Task and issue | Requirements and checks | Evidence to inspect |
| --- | --- | --- | --- |
| [National geography](geographic-data.md) | J25 (I47) and J13 (I10) | R43 (T43) and R12 (T12) | Geographic release comparison, unresolved county choice, and separate gaps for legal and service results |
| [Legal research](legal-research.md) | J11 (I12) and J21 (I48) | R26 (T26) and R27 (T27) | Reject a binding claim supported only by a summary. Withhold a conflicting time calculation. |
| [Legal information](legal-information.md) | J15 (I44) and J08 (I22 and I43) | R10 (T10) and R06 (T06) | Verify scope labels when a municipal source expires and a separate issue remains supported |
| [Resource verification](resource-verification.md) | J07 (I26) and J02 (I02) | R23 (T23) and R21 (T21) | Exclude a nearby office outside its service area. Count a shared program once and retain contact access with incomplete answers. |
| [Editorial review](editorial-lifecycle.md) | J23 (I23) and J24 (I27) | R29 (T29) and R40 (T40) | Withdraw a broken route, retain a verified alternative, and check dependent views and staff decision history |
| [Privacy](privacy.md) | J16 (I31) and J09 (I49) | R38 (T38) and R39 (T39) | Inspect storage and referral traffic, then clear the session while a delayed response is pending |

For each variation, compare the [proposed architecture](architecture.md) with the actual point of enforcement when it exists. Check scope and withdrawal on both search and direct access. Repeat geographic cases with a recognized area outside the pilot and no approved local records.

## Relational design checks

Use the [dictionary](database/dictionary.md) and [relationship diagrams](database/relationships.md) to trace the following cases. Each row refines existing checks. These are design expectations. Only the behaviors in the evidence map have been exercised locally.

| Journey and issue | Requirements | Planned checks | Relationship or invariant to inspect |
| --- | --- | --- | --- |
| J04, I17 | R03, R07 | T03B, T07B | Changing rental area preserves issue identity but discards prior area, scope, and referral matches |
| J07, I21 and I26 | R22, R23 | T22A, T23B | Reviewed issue_term rows can link a phrase to both questions. A nearby excluded service_area never earns a result. |
| J08, I22 and I43 | R06, R26 | T06A, T26A | Distinct claim_issue sets preserve their own evidence while program_issue prevents duplicate counts for a shared offering |
| J13, I10 | R08, R12 | T08B, T12B | An overlap in area_relation cannot supply a confirmed county for a mandate |
| J15, I44 | R10, R11 | T10B, T11A | A K02 claim cannot establish municipal scope for K04. Show the gap even when K04 is selectable. |
| J02, I02 | R19, R21 | T19A, T21B | A criterion retains the provider citation. Missing comparison terms preserve contact access without a tenant answer row. |
| J18, I38 | R15, R18 | T15A, T18A | A language and format must be confirmed on the same contact_route through route_feature |
| J21, I48 | R25, R27 | T25A, T27B | A conflicting claim_change suppresses a timing conclusion and keeps independent help accessible |
| J22, I54 | R26, R29 | T26A, T29B | A withdrawn court source invalidates dependent publication parts, including newly generated print views |
| J23, I23 | R28, R30 | T28B, T30B | A report identifies the exact contact revision seen even after its replacement |
| J24, I27 | R29, R40 | T29A, T40B | Publication requires the latest valid decisions. A reader cannot restore expired evidence through a direct link. |
| J16, I31 | R38, R39 | T38A, T39B | Confirm that review history, diagnostics, and exports contain no tenant searches or navigation state |
| J25, I47 | R42, R43 | T42A, T43B | Add a recognized county role without a mandate or program. Neither verified coverage measure may rise. |

Before accepting a future implementation, exercise duplicate keys, mismatched revision kinds, invalid child versions, cross-release references, stale approvals, and concurrent withdrawals in isolated transactions. Verify that a rejected edit leaves the previous safe state intact. Check the [geographic rollout](coverage-strategy.md) independently of data volume. A nationwide reference must reconcile beyond the proposed research areas before T43A can pass.

## Local evidence map

The checks below exercise portions of the planned scenarios. Only the current paths marked Local in the [requirement catalog](product-requirements.md) count as delivered locally. The [progress record](progress.md) describes the test environment and remaining work.

| Journey or check | Evidence | Scope and open questions |
| --- | --- | --- |
| J04, J05, T01–T03, T07 | [Browser journeys](../web/e2e/journeys.spec.ts) and [catalog tests](../tests/test_catalog.py) | Enter each page, browse without disclosing a location, inspect issue examples, and independently change rental area and topic. Reviewed action plans remain open. |
| J01, T35 | [Directory outage](../web/e2e/journeys.spec.ts) and [fetch tests](../web/src/data.test.ts) | Retain the search through a failed directory load and retry. National help links remain available. No claim of offline support. |
| J13, J25, T09, T11, T43 | [Release tests](../tests/test_areas.py), [input checks](../tests/test_census.py), and [national API reconciliation](../tests/test_nationwide.py) | Check code preservation, complete dated sets, empty coverage, and parentage. Municipal ambiguity, mixed legal and service coverage, and release review remain open. |
| J07, J23, J24, T13–T16, T22, T28–T29, T41 | [Private intake](../tests/test_intake.py), [API](../tests/test_api.py), and [filters](../web/src/filter.test.ts) | Check unsafe links, unreviewed and withdrawn submissions, phrase matching, and state versus county reach. No substantive verification or ranked benchmark. |
| J09, J17, J19, T05, T31–T34 | [Accessibility checks](../web/e2e/access.spec.ts) | Check urgent contact access, skip navigation, keyboard dismissal, focus restoration, automated findings, and horizontal overflow. Manual assistive technology checks remain open. |
| J16, T37–T39 | [Privacy journey](../web/e2e/privacy.spec.ts) and [anonymous browser use](../web/e2e/journeys.spec.ts) | Use the primary paths without accounts or device access. Inspect browser storage and requests for a synthetic term and clear choices across navigation. Broader infrastructure logs and back-forward caches require further review. |
| T42 and persistence | [Migration tests](../tests/test_migrations.py) and [catalog reload](../tests/test_catalog.py) | Confirm rollback in a temporary schema, inspect foreign keys, and reject broken relationships. Adding and retiring a complete published path remains future work. |

### Review and matching milestone

Each journey has a browser check for at least part of its path. Later journeys often exercise only a fallback. Test-only programs and claim text are isolated in rolled-back database tests or intercepted browser responses. The browser checks do not certify the providers, legal research, or the end-to-end publication of a real record.

| Requirement | Evidence and limits |
| --- | --- |
| R04–R06 | [Preparation coverage](../web/src/Preparation.test.ts), [overlap](../web/e2e/overlap.spec.ts), and [journey scenarios](../web/e2e/scenarios.spec.ts) exercise alternate questions, shared referrals, and urgent help. Preparation prompts contain no legal determinations. |
| R08–R12 | [County search](../web/e2e/location.spec.ts) requires confirmation. [Guidance](../web/e2e/guidance.spec.ts) and [scope checks](../web/src/coverage.test.ts) exercise federal, state, and county layers. J13 uses statewide fallback. See the place checks below for municipal selection. |
| R13–R23 | [Directory checks](../web/e2e/directory.spec.ts), [search checks](../web/src/filter.test.ts), and J01, J02, J07, J10, J14, J18, and J20 in the journey scenarios cover contact methods, criteria, optional self-comparison, and confirmed filters. Only program-wide access features are supported. Independent relevance review remains open. |
| R25–R30, R40–R41 | [Content validation](../tests/test_content.py), [editorial workflow](../tests/test_editorial.py), [staff scope](../tests/test_staff.py), and J23–J24 exercise authority types, precise cutoffs, replacement, stale links, and reports. Permissions use controlled identities. Human qualifications and claim accuracy cannot be inferred. |
| R31–R39 | [Access](../web/e2e/access.spec.ts), [privacy](../web/e2e/privacy.spec.ts), and J02, J12, J17, and J19 cover reflow, print media, keyboard recovery, clearing, and browser requests. Screen readers, physical print output, and infrastructure logs still need review. |

### Official documents and places

| Tasks | Checks | Limits |
| --- | --- | --- |
| J13, J25, R08–R12, R43 | [Geographic reconciliation](../tests/test_nationwide.py) and [T12 county choices](../web/e2e/location.spec.ts) cover multiple county links, citywide results, and explicit county selection. | The Census subset supplies choices. Court districts and partial provider territories still require separate evidence. |
| J14, R23–R24 | [T24 distance order](../web/e2e/directory.spec.ts) and [ranking](../web/src/filter.test.ts) exercise ties, unknown distances, and a nearby excluded office. | Controlled offices only. The reference point is independent of the tenant's location within the place. |
| J03, J04, J15, R04, R10, R25–R29 | [Source search](../web/e2e/sources.spec.ts), [source checks](../tests/test_references.py), [HUD documents](../tests/test_register.py), and [editorial dependencies](../tests/test_editorial.py) cover issue routing, pinpoint links, failed scans, changed sources, and suppressed versions. | A source match or a publication date cannot decide eligibility, timing, or legal applicability. |
| J12, J17, J19, R31–R36 | [Guide and source journeys](../web/e2e/sources.spec.ts) and [access checks](../web/e2e/access.spec.ts) exercise language changes, print styles, and narrow views. | Manual accessibility testing and independent translation review remain open. |

### Accessible tenant navigation

| Tasks | Evidence | Remaining validation |
| --- | --- | --- |
| J03, J04, J13, J25, R03, R07–R12, R38, R43 | [Postal relationships](../tests/test_postal.py) and [location journeys](../web/e2e/location.spec.ts) check leading zeros, cross-state results, explicit selection, state-only fallback, name search, private input, and manual recovery. | Verify future geographic editions and investigate unresolved locations. ZIP suggestions cannot establish legal coverage. |
| J01, J05, J18, J19, R02, R18, R22, R31–R35 | [Topic checks](../web/src/topics.test.ts), [language journeys](../web/e2e/language.spec.ts), and [mobile checks](../web/e2e/access.spec.ts) cover catalog translations, local search, independent filters, focus, narrow views, and urgent access after network failure. | Review translations with speakers of each language and exercise complete tasks with assistive technology. |
| J09, J12, J16, J17, R04–R06, R36–R39 | [Plan and checklist checks](../web/e2e/language.spec.ts) exercise jump targets, temporary selections, printing, and clearing across routes. | Check physical printouts and shared-device workflows with tenants. |

## Multiple issues and language access

- R02 and J05 use [catalog search checks](../web/src/topics.test.ts) for everyday phrases in Spanish, French, and Simplified Chinese with the English interface. [Ranking checks](../web/src/filter.test.ts) cover exact aliases, partial titles, and descriptions. These editorial examples do not establish R22 performance on independently reviewed referral searches.
- R03 and J04 use [topic replacement](../web/e2e/journeys.spec.ts) to check that changing the primary issue preserves the rental location.
- R06 and J08 use [overlapping issues](../web/e2e/overlap.spec.ts) to exercise library additions, reopening an existing issue, combining related suggestions, moving keyboard focus, and removing an issue. The checks use local test inputs.

For R04 and J05, [preparation tests](../web/src/Preparation.test.ts) check language coverage, distinct questions, and topic links. [Browser tests](../web/e2e/language.spec.ts) select every issue in Spanish, French, and Simplified Chinese and compare the visible preparation and adviser questions with the corresponding plan. Legal explanations require separate review.

## Local release evidence

- R02, R04, R06, R35, and R36 use [language journeys](../web/e2e/language.spec.ts), [document choices](../web/src/records.test.ts), and [offline download checks](../web/e2e/privacy.spec.ts). Exercise J05 without entering an address.
- R14, R18, R23, and R29 use [directory checks](../web/e2e/directory.spec.ts) for exact versions, matching filters, and withdrawals. Review J24 with a replacement version.
- R28, R30, R40, and R41 use [review tests](../tests/test_editorial.py), [research reconciliation](../tests/test_leads.py), and [API checks](../tests/test_api.py). Test staff access and investigate reported items before publication.
- R42 and R43 use [edition comparison](../tests/test_areas.py) and [national reconciliation](../tests/test_nationwide.py). Compare public coverage separately.
- R03, R12, J04, and J13 use [county correction checks](../web/e2e/sources.spec.ts) for explicit county choices and changing location on the Sources page. [Pilot tests](../tests/test_editorial.py) check scope, duplicate inputs, and removal of withdrawn guidance under R43.
- R22 and J07 use [evaluation checks](../web/src/evaluation.test.ts) for rank 6, expired records, location exclusions, and empty denominators. T22A still needs an independently judged search set.
- R30 and R40 use [revision checks](../tests/test_editorial.py) to verify nested evidence changes and denial of comparison when the reader lacks access to either version.
- R12, R15, R23, and J13 use [directory journeys](../web/e2e/directory.spec.ts) and [publication checks](../tests/test_editorial.py) for place restrictions, conflicting counties, shared links, and missing intersections.
- R28, R29, and J24 use [audit checks](../tests/test_editorial.py) for citation changes, failed checks, expired evidence, replacements, and withdrawals.
- R31–R33, J17, and J19 use [magnification checks](../web/e2e/access.spec.ts) and [keyboard recovery](../web/e2e/scenarios.spec.ts) for wrapped selections, location corrections, and distinct search announcements.
- R02, R35, J05, and J06 use the [catalog comparison](../tests/test_catalog.py), [response checks](../web/src/data.test.ts), and [browser journeys](../web/e2e/journeys.spec.ts) for delayed catalog arrival, unusable responses, manual retry, and preparation during outages.
- R29, R35, R36, R38, J01, and J16 use [reconnection checks](../web/e2e/privacy.spec.ts) to test retained searches, optional data requests, hidden referrals, and cancellation of pending print checks. Browser events simulate connectivity changes.
