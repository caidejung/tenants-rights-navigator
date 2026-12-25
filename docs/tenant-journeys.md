# Tenant journeys

These hypothetical scenarios describe intended use. They provide no evidence of user research, available services, legal protections, or live features. Each outcome describes what a tenant could learn or do within the product. A provider would still need to confirm service availability and eligibility.

A tenant can start with a problem, a place, or a known provider. Guided help should ask about the rental location and issue in either order, show what was matched, and let the tenant revise either answer. Browsing and urgent help should remain available throughout. When local information runs out, the tenant should see where coverage ends.

The final column refers to [product requirements](product-requirements.md). The word “Later” marks a journey that includes a later capability. The obstacle column gives an alternative path, including an initial option where a later feature is involved.

## Rent, bills, and deposits

| ID | Circumstances and goal | Entry point | Expected interactions | Obstacle and alternative | Desired outcome | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| J01 | A shift worker lost hours and needs rent assistance before the next payment | Directory | Search for rent help, select the rental area, and compare intake methods | A dropped connection interrupts results. Retry with the same filters. | Find a phone number to use during a break | R13, R14, R17, R35 |
| J02 (Later) | A seasonal worker with variable income wants to check a program's criteria | Provider page | Read the source, start optional screening, and skip the income question | Monthly income is uncertain. Read the criteria directly and contact intake. | Identify what to ask without receiving a false denial | R19, R20, R21 |
| J03 | A retiree on a fixed income wants to understand a proposed rent increase | Guided help | Select the state, compare available guidance levels, and open a source | Several towns share a name. Continue at state level until the town is confirmed. | Separate statewide information from local questions | R07, R08, R09, R10 |
| J04 | A former tenant now living elsewhere wants help with a withheld deposit | Issue browser | Choose the old rental location, open deposit guidance, and check its scope | The new city was selected by mistake. Correct it without losing the topic. | Find a next step relevant to the former home | R01, R03, R04, R07 |
| J05 | A first-time renter sees an unfamiliar fee and cannot classify it | Home | Browse examples, choose a related topic, and review possible next steps | No example fits. Search for general tenant advice instead. | Reach someone who can review the charge | R01, R02, R04, R13 |

## Home conditions and access

| ID | Circumstances and goal | Entry point | Expected interactions | Obstacle and alternative | Desired outcome | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| J06 | A parent with no heat wants help on a slow phone connection | Urgent help | Open contact options and look for a phone route | Local coverage is missing. Check clearly labeled broader options. | Identify an available contact without lengthy intake | R05, R11, R17, R33 |
| J07 | A renter with a recurring leak knows the word “repairs” but no agency name | Directory search | Search in familiar terms and compare relevant local results | A nearby service covers another town. Check the displayed service area. | Select a provider covering the rental | R13, R15, R22, R23 |
| J08 (Later) | A tenant facing mold and a threat after complaining wants both concerns addressed | Guided help | Select unsafe conditions and retaliation, then compare sources and shared referrals | If the tenant must review topics separately, revisit the issue selector with the same location. | Find distinct information for each concern | R03, R06, R26 |
| J09 | A renter outside a locked apartment needs immediate help on a borrowed phone | Home | Open urgent help, note a number, and clear choices | The tenant has no lease copy or sign-in details. Continue anonymously. | Leave with a contact and clear the app session | R05, R37, R39 |
| J10 | A household with a utility shutoff notice needs assistance in a rural area | Directory filters | Select utility help and the rental area, then inspect coverage | No results appear. Relax the service filter and check broader assistance. | Understand the gap and find a possible referral | R11, R14, R16 |

## Lease changes and shared housing

| ID | Circumstances and goal | Entry point | Expected interactions | Obstacle and alternative | Desired outcome | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| J11 | A student considering a sublet wants to understand unfamiliar lease language | Topic link | Check the location, read the explanation, and follow the citation | The wording is specific to the lease. Open the individual help route. | Prepare a question for a legal adviser | R04, R25, R26 |
| J12 | A caregiver relocating for family reasons wants to explore ending a lease early | Library computer | Browse the issue, print a summary, and clear the session | Home internet is unavailable. Use the printed contacts and source details. | Take away a readable reference without saving a profile | R36, R37, R39 |
| J13 (Later) | A tenant in a city spanning 2 counties wants renewal information | Location selector | Select the city, check county choices, and confirm the county if known | The county is unknown. Use confirmed broader guidance only. | Avoid relying on the wrong county's material | R08, R09, R12 |
| J14 (Later) | Housemates disputing shared expenses want an accessible mediation office within bus range | Directory | Filter for mediation, order covered offices by estimated distance, and inspect addresses | No estimate is available. Compare contact details and ask about remote sessions. | Shortlist offices and confirm travel arrangements independently | R14, R15, R17, R24 |
| J15 | A long-term renter wants to know whether local rent stabilization information exists | Issue browser | Select the municipality and check the scope and date of each source | The city has no reviewed entry. Check broader referrals without inferring whether protections apply. | Identify a local question that still needs review | R10, R11, R25, R26 |

## Privacy, discrimination, and accessibility

| ID | Circumstances and goal | Entry point | Expected interactions | Obstacle and alternative | Desired outcome | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| J16 | A tenant experiencing harassment shares a computer and wants confidential help | Directory | Search anonymously, note a contact, and clear choices | Browser history may remain. Read the limits of clearing before leaving. | Understand what the app can remove | R37, R38, R39 |
| J17 | A screen reader user wants help requesting a disability accommodation | Guided help | Navigate by keyboard, correct an invalid location, and listen for the result count | A place name is rejected. Follow the announced correction or continue with the state. | Reach a referral without sighted assistance | R09, R31, R32, R34 |
| J18 (Later) | A renter with limited English wants language support for a discrimination complaint | Directory | Choose language and service, then inspect confirmed support | Language support is unknown. Use the provider's published contact method to check. | Distinguish confirmed support from a possibility | R15, R17, R18 |
| J19 | A tenant with low vision wants to read about repeated unannounced entry | Mobile topic page | Enlarge text, read the explanation, and follow the help link | Dense source text is difficult to read. Return to the summary and contact route. | Reach individual help without losing content at increased text size | R04, R25, R33, R34 |
| J20 (Later) | A Deaf tenant seeking help with a noise dispute needs a written contact option | Directory | Filter for written intake and open a verified web route | Only telephone support is confirmed. Browse other providers and inspect their contact methods. | Identify a usable route or an explicit gap | R16, R17, R18 |

## Urgency and referral reliability

| ID | Circumstances and goal | Entry point | Expected interactions | Obstacle and alternative | Desired outcome | Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| J21 | A renter with an eviction notice is unsure which date matters | Urgent help | Select the rental area and look for court or legal aid contacts | Timing information conflicts. Seek individual help without relying on a generated date. | Find a verified route for checking the notice | R05, R25, R27 |
| J22 | A tenant facing a first housing court appearance needs a reference to take along | Court topic | Confirm the court area, check the official source, and print contact details | A saved link has expired. Return to current verified alternatives. | Carry a dated reference for contacting the court | R10, R26, R29, R36 |
| J23 (Later) | A tenant seeking help with pests reaches a disconnected phone number | Provider page | Report the broken contact, then return to other verified records | Reporting is unavailable or the tenant wants to skip it. Search for another provider directly. | Continue seeking help without submitting personal details | R13, R28, R29, R30, R37 |
| J24 | A renter following a shared link about a landlord dispute wants to verify the organization | Saved referral | Check the source, review date, and official destination | The listing was withdrawn. Use the directory instead of an outdated link. | Reach only current, approved contact information | R15, R28, R29, R40, R41 |
| J25 (Later) | A mobile home resident in a newly covered area wants help with a lot rental issue | Issue browser | Select the new topic and location, then inspect matching resources | The topic exists but local referrals are pending. Check broader verified services. | Understand which parts of the new coverage are available | R02, R11, R23, R42, R43 |
