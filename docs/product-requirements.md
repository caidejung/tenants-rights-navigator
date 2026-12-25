# Product requirements

Tenant Rights Navigator should help a residential tenant in the United States answer the following questions. What issue am I facing? Which information applies where I rent? Where can I get help?

These requirements describe the intended product. The [progress report](progress.md) tracks the development subset. Initial scope covers a complete path from a problem to a sourced explanation or referral in supported locations. It also covers safe exits when coverage is missing. The launch locations, topics, and providers remain undecided.

- **Initial** means required before the first public release
- **Later** means a longer-term objective with no release date
- **P0** protects access, privacy, or accuracy and blocks release of the affected feature
- **P1** supports a core task in its assigned phase
- **P2** improves an existing path after its prerequisites are met
- **Proposed** means the behavior remains future work
- **Partial** means a subset exists or material acceptance checks remain open
- **Local** means the behavior works in the current local workflow with [test evidence](traceability.md). It conveys no legal, accessibility, or production certification.

Keep identifiers stable when priorities change. Record implementation evidence and a passing acceptance check before marking a requirement verified. A check using a controlled example tests behavior only. Publishing real content requires separate source review.

## Finding a starting point

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R01 | Offer guided and independent entry | Some tenants already know what they need | Initial | P1 | From home, reach issue browsing, guided help, and the directory in 1 action each | Local |
| R02 | Describe issues in everyday words | Tenants may lack legal vocabulary | Initial | P1 | Each published topic has a concrete example and a plain label. An unsure option opens the topic list without requiring a selection. | Local |
| R03 | Allow changes during guided help | A first guess can be wrong | Initial | P1 | Change the issue or location from results and see updated results with the other choice preserved | Local |
| R04 | Present a short action plan | A stressed reader needs a place to start | Initial | P1 | Each supported path shows the selected scope, a sourced explanation, a possible next step, and a route to help | Partial |
| R05 | Keep urgent help within reach | A tenant may have little time | Initial | P0 | From home, guidance, and empty results, reach urgent contact options in 1 action without completing intake | Partial |
| R06 | Support overlapping issues | A dispute can involve several problems | Later | P2 | Select 2 topics, see guidance grouped by topic, and remove either without losing the other or duplicating a shared referral | Proposed |

## Matching the rental location

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R07 | Ask where the rental is located | People may seek help after moving | Initial | P0 | With device location denied, select a rental state and locality manually without a street address | Local |
| R08 | Resolve ambiguous locations explicitly | Place names and postal areas can overlap | Initial | P0 | For a query with 2 candidate jurisdictions, show both with their parent areas and apply neither until confirmed | Proposed |
| R09 | Allow partial or missing locations | A tenant may know only the state | Initial | P0 | With a state alone, show only confirmed state and national matches. With no location, label national material and keep browsing available. | Partial |
| R10 | Separate levels of legal coverage | Local material may have narrow scope | Initial | P0 | Label each applicable federal, state, county, or municipal source separately. Exclude neighboring material and omit inapplicable levels. | Proposed |
| R11 | Explain gaps in geographic coverage | Missing records can look like an absence of rights | Initial | P0 | For an unsupported place, name the gap, offer broader verified help where available, and allow location changes without implying no protections exist | Partial |
| R12 | Match areas that cross boundaries | A city can span several counties | Later | P0 | For a city spanning 2 counties, retain citywide matches while awaiting county confirmation, then add only the selected county’s matches | Proposed |

## Finding and comparing assistance

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R13 | Search by service or organization | Tenants may have only a name or a need | Initial | P1 | A known name and a supported service term each retrieve the expected active listing within scope | Partial |
| R14 | Filter assistance by service and area | A large directory can obscure relevant help | Initial | P1 | Combine both filters, verify every result meets both, and clear either independently | Partial |
| R15 | Show a complete referral record | Tenants need to assess a provider before calling | Initial | P0 | Each visible record lists service, coverage, eligibility or unknown status, contact route, official link, source, verification state, and review date | Partial |
| R16 | Offer recovery from empty searches | A narrow query may hide useful results | Initial | P1 | A search with no matches displays active constraints and offers a retry with fewer filters while preserving the confirmed rental area | Partial |
| R17 | Distinguish contact methods | A tenant may lack reliable phone or data access | Initial | P1 | Label verified phone, online, and in-person routes where offered. Never present an unavailable route as usable. | Proposed |
| R18 | Filter by language and access needs | A contact route may be unusable | Later | P1 | A requested language and access method return only confirmed matches. Unknown support is identified separately. | Proposed |

## Eligibility and search quality

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R19 | Explain provider criteria with attribution | Providers make intake decisions | Initial | P0 | Each criteria summary links to its source, directs the tenant to confirm with the provider, and makes no promise of acceptance | Partial |
| R20 | Make eligibility questions optional | Sensitive details can deter help seeking | Later | P0 | Skip each question or leave screening entirely and still reach the full directory with location and topic intact | Proposed |
| R21 | Explain tentative screening results | Missing answers must not become denials | Later | P0 | For aligned, conflicting, and incomplete answers, show the relevant provider criterion, flag uncertainty, and keep contact options available in each case | Proposed |
| R22 | Recognize common search terms | A tenant may describe symptoms instead of services | Initial | P1 | For each reviewed synonym pair, both terms return the designated relevant resource in the top 5 results of a fixed test set | Partial |
| R23 | Rank by confirmed coverage and relevance | Nearby services can be out of scope | Initial | P0 | With otherwise equal records, a direct topic match precedes a general match, an out-of-area result is absent, and repeated queries preserve order | Partial |
| R24 | Offer optional distance ordering | Travel affects in-person access | Later | P2 | Within equally relevant covered results, sort known distances from a selected locality center nearest first, label estimates, and place unknown distances last | Proposed |

## Legal information and editorial review

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R25 | Explain the limits of guidance | Readers may mistake information for advice | Initial | P0 | Each guidance page and print view identifies its jurisdiction, states that it gives general information, and offers a route to individual help without predicting outcomes | Partial |
| R26 | Cite substantive legal claims | Readers need to verify the basis for guidance | Initial | P0 | Require matching scope, title, issuer, authoritative source link, pinpoint citation, and review date for each claim. Block a binding statement without applicable primary authority. | Proposed |
| R27 | Withhold unsupported time limits | A guessed date could mislead a tenant | Initial | P0 | For missing or conflicting timing sources, show no calculated deadline and offer a verified court or legal aid contact when available | Partial |
| R28 | Require verification before publication | Unchecked listings can waste scarce time | Initial | P0 | Require current verified evidence, reviewer, source, last and next checks, and approval of the exact version across search, guidance, and direct views | Partial |
| R29 | Retire stale or disputed material | Rules and services change | Initial | P0 | At the review cutoff or on withdrawal, suppress the affected item across public views, flag it for review, and retain unrelated verified alternatives | Partial |
| R30 | Accept reports of outdated information | Tenants may discover a broken contact first | Later | P1 | Report a listed problem by record and reason without personal details. The reviewer sees the affected version and can record a disposition. | Proposed |

## Accessible and resilient use

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R31 | Support keyboard operation | Some people cannot use a pointer | Initial | P0 | Complete intake, search, filtering, and referral selection by keyboard with logical order, visible unobscured focus, and no trap | Partial |
| R32 | Announce form changes and errors | Visual feedback alone can be missed | Initial | P0 | A screen reader announces each input label, associated error, and updated result count without requiring a manual page scan | Partial |
| R33 | Keep content readable on small screens | Phones and magnification reduce available space | Initial | P0 | At 320 CSS pixels wide and separately at 200% text size, core paths retain all text and controls without horizontal page scrolling | Partial |
| R34 | Meet WCAG 2.2 AA across complete tasks | A single inaccessible step can prevent access | Initial | P0 | Document manual and automated checks for every applicable A and AA criterion across each launch path, including errors, with no unresolved failures | Partial |
| R35 | Preserve context after a connection failure | Restarting can cost time and data | Initial | P1 | Interrupt a search, distinguish failure from 0 matches, and retry without reentering choices or displaying stale matches as current | Local |
| R36 | Provide a printable summary | Internet access may be temporary | Initial | P1 | Print a path with its scope, sources, review dates, and contact details legible in grayscale, without controls or screening answers | Partial |

## Privacy, security, and maintenance

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R37 | Allow anonymous public use | Personal disclosure can create risk | Initial | P0 | Complete all tenant paths without an account, name, email, document upload, exact address, or device permission | Local |
| R38 | Limit exposure of tenant inputs | Shared devices and logs may reveal sensitive needs | Initial | P0 | A distinctive test query and screening answer appear in no URL, persistent browser store, application log, analytics event, or outbound referral request | Partial |
| R39 | Let tenants clear their session | Another person may use the same device | Initial | P0 | Clear choices, then reload and navigate back. No prior inputs or personalized results reappear in the app. Explain limits on clearing browser history. | Partial |
| R40 | Restrict editorial changes | Unauthorized edits can misdirect tenants | Initial | P0 | Anonymous and read-only attempts to publish or withdraw records fail without changes. Authorized changes record actor, time, and version. | Proposed |
| R41 | Validate published links and text | Untrusted content can expose readers to harm | Initial | P0 | Reject executable link schemes and render embedded markup in plain-text fields inert in previews, results, and detail pages | Partial |
| R42 | Extend coverage through structured records | New places and topics should reuse existing flows | Initial | P1 | Add a test topic, jurisdiction, and linked resource through data alone. Verify browsing, matching, and removal without changing application logic. | Partial |

## Nationwide recognition

| ID | Requirement | Rationale | Phase | Priority | Acceptance criteria | Status |
| --- | --- | --- | --- | --- | --- | --- |
| R43 | Recognize every county and county equivalent in all 50 states and the District of Columbia | A tenant needs an accurate location even when local research is incomplete | Later | P1 | Reconcile every in-scope identity in a declared release to exactly 1 selectable identity at that level. Report 0 missing or duplicate identities before claiming national recognition. Withhold legal and assistance coverage labels independently when either lacks evidence. | Partial |
