# Requirements and acceptance planning

Use the [journeys](tenant-journeys.md) to choose a task, then look up each linked [requirement](product-requirements.md) below. The requirement supplies the pass criteria, priority, and phase. Journey references show who would be affected, including when the check itself requires editorial access.

Each row pairs related acceptance checks. Append A or B to the test ID to identify the column, so T03B checks a location correction against R03. No check has been run against an application. Use controlled examples without real tenant data. Record the build, inputs, expected and observed results, environment, and supporting evidence for each future run.

## Dependencies and exceptional cases

- Establish reviewed jurisdiction boundaries and service areas before matching. If a boundary is ambiguous, fall back to the confirmed level. Defer county matching in split cities until R12 is available.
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
| R10 | J03, J15, J22 | T10 | Inspect labels for each relevant level in a covered municipality | Include a neighboring city in the data and check its exclusion |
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
| R24 | J14 | T24 | Sort equally relevant offices and check estimates against locality center distances | Include an unknown distance and verify it appears last |
| R25 | J11, J15, J19, J21 | T25 | Inspect scope, limits, and referral on each guidance page | Check the print view for the same limits and absence of promises |
| R26 | J08, J11, J15, J22 | T26 | Compare each citation with the claim and its geographic scope | Omit each required field in turn and expect publication to fail |
| R27 | J21 | T27 | Inspect guidance with consistent reviewed timing information against its source | Use absent and conflicting timing sources and verify no generated date and a contact where available |
| R28 | J23, J24 | T28 | Publish a fully reviewed example and verify all public views | Remove each review field in turn and check all public views for leaks |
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
