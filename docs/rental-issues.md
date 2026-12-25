# Rental issue taxonomy

Start with what happened or what the tenant wants to do. These proposed categories organize navigation and future research. They make no finding about legality, urgency, eligibility, or coverage. The example searches are editorial suggestions, not collected queries.

## Choosing a parent

Each issue belongs to a single browse group. Use the tenant's immediate question to break ties. Offer related issues across groups without making the tenant pick a legal theory.

| Parent | Browse group | Use when the question concerns |
| --- | --- | --- |
| G01 | Rent and financial disputes | Rent, charges, payment records, or help paying bills |
| G02 | Leases and occupancy | Terms, people in the home, or changes to a tenancy |
| G03 | Security deposits | Money held as security at any stage |
| G04 | Housing conditions | A symptom or hazard in the home |
| G05 | Maintenance and repairs | Getting work done or sorting out repair costs |
| G06 | Landlord conduct | Access, pressure, privacy, or interference |
| G07 | Housing discrimination | Suspected unequal treatment in housing |
| G08 | Disability accommodations | A disability-related change to a rule, space, or service |
| G09 | Tenant protections | A question about a possible safeguard or special rental setting |
| G10 | Eviction and housing displacement | Loss of a home, threatened removal, or an urgent need to relocate |
| G11 | Housing court procedures | Understanding or participating in a court case |

## Reading and extending the catalog

- **Identity** — Assign the next unused I number permanently. Give each issue a unique lowercase slug with hyphens between words. Keep the parent out of the slug so regrouping preserves links. Preserve former slugs as redirects and retired IDs as historical references.
- **Scope** — Use the heading as the parent for every row below it. Split issues when the tenant's question, possible next step, or evidence needed differs. Keep variations in wording as synonyms. Treat language, location, urgency, and preferred contact method as separate choices.
- **Search** — Pair a possible tenant query with alternate names for the topic. Review synonyms with local editors before using them for R22. For ambiguous words such as “notice,” offer labeled choices and an unsure route to browse or search the directory. Never infer a court case from a keyword.
- **Related issues** — Each related ID suggests an optional next question. Links can be directional. Keep the rental location when switching issues under R03. Later, R06 would allow multiple selections while preserving distinct guidance and sharing a referral where appropriate.
- **Traceability** — Each row names a [requirement](product-requirements.md) and a [journey](tenant-journeys.md) that exercises it. A tilde before a journey marks a reusable interaction or barrier from a different situation. Such a link leaves a gap in direct scenario coverage.
- **Priority** — First means a candidate for initial research, Next means a follow-up once the core paths work, and Later means additional specialist or local review is likely. These are proposed implementation priorities for topics. They never determine urgency or override release requirements.
- **Review** — Before adding a topic, compare its scope with nearby descriptions, check the slug against current and retired names, and review its links in both directions. For a split, retain the old entry as a choice between the new topics. For a merger, point old names to the surviving issue. Recheck affected translations, journeys, and source mappings before publication.

Every topic should support plain labels and examples (R02), keyboard and screen reader access (R31–R34), and anonymous use (R37–R39). Do not expose catalog tables as the tenant interface. Offer short lists with descriptive links and keep urgent help available independently of classification (R05).

## G01 Rent and financial disputes

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I01 | rent-increase | My rent is going up | A proposed change to the regular rent | can they raise my rent | rent hike, rent increase | I10, I44 | R08 | J03 | First |
| I02 | rent-assistance | I need help paying rent | Finding assistance and checking intake criteria | short on rent this month | rental aid, rent relief | I03, I07 | R14 | J01 | First |
| I03 | back-rent | I owe rent | Unpaid balances and possible payment arrangements | can I pay in installments | rent arrears, past-due rent | I02, I05 | R13 | ~J01 | Next |
| I04 | extra-fees | I was charged an extra fee | Nonrecurring or recurring charges outside base rent | what is this late charge | late fees, add-on charges | I01, I08 | R02 | J05 | First |
| I05 | payment-records | My payment is missing | Disputes over recorded payments or receipts | I paid but it says unpaid | missing credit, rent ledger error | I03, I04 | R04 | ~J05 | Next |
| I06 | utility-billing | My utility bill looks wrong | Allocation of utility charges between households or parties | why am I paying for next door | shared meter, billing dispute | I07, I13 | R14 | ~J14 | Next |
| I07 | utility-assistance | I need help keeping utilities on | Affordability or a supplier's shutoff warning | help with electric bill | energy aid, utility relief | I02, I06 | R16 | J10 | First |

## G02 Leases and occupancy

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I08 | lease-terms | I need help reading my lease | Understanding a clause or an unclear rental agreement | what does this clause mean | rental terms, lease wording | I09, I12 | R25 | J11 | First |
| I09 | lease-violation | I was told I broke a lease rule | An allegation about conduct or occupancy | landlord says I broke the rules | lease breach, rule violation | I08, I14 | R04 | ~J11 | Next |
| I10 | lease-renewal | My lease is ending | Renewal offers, changed terms, or nonrenewal | can I stay another year | lease extension, renewal refusal | I01, I11 | R09 | J13 | First |
| I11 | ending-early | I need to move out early | Leaving before the expected end of the agreement | break my lease to move | early termination, lease break | I10, I12 | R36 | J12 | Next |
| I12 | subletting | Someone else may take my place | Temporary sublets or a transfer to another renter | can a friend take over my lease | sublease, lease takeover | I08, I11 | R26 | J11 | Next |
| I13 | roommate-disputes | My roommate and I disagree | Shared expenses or responsibilities between occupants | roommate won't pay their share | housemate conflict, roommate mediation | I06, I14 | R14 | J14 | Next |
| I14 | guests-and-occupants | Someone is staying with me | Visitors or adding someone to the household | can my partner move in | guest rules, additional occupants | I09, I13 | R25 | ~J11 | Next |

## G03 Security deposits

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I15 | deposit-collection | I was asked for a deposit | Identifying a deposit and its requested amount | how much security up front | move-in deposit, security payment | I04, I16 | R02 | ~J05 | Next |
| I16 | deposit-custody | Who holds my deposit? | Tracking funds during the tenancy or a change of owner | new owner can't find my deposit | deposit transfer, deposit account | I15, I17 | R07 | ~J04 | Later |
| I17 | deposit-return | I haven't received my deposit | Missing funds after leaving the home | moved out and got nothing back | deposit refund, withheld deposit | I16, I18 | R03 | J04 | First |
| I18 | deposit-deductions | My landlord kept part of my deposit | Specific deductions for damage, cleaning, or other costs | charged for carpet after moving | damage deduction, cleaning deduction | I17, I04 | R04 | ~J04 | Next |

## G04 Housing conditions

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I19 | no-heat | My home has no heat | Loss of heat or an unreliable heating system | apartment freezing at night | broken furnace, heat outage | I26, I33 | R05 | J06 | First |
| I20 | water-access | I have no running or hot water | Loss of water supply or hot water | shower only runs cold | water outage, no hot water | I21, I33 | R17 | ~J06 | First |
| I21 | leaks | Water is coming in | Leaks, flooding, or water damage | ceiling drips every rain | plumbing leak, water intrusion | I22, I26 | R22 | J07 | First |
| I22 | mold | I see mold or smell dampness | Visible growth or recurring dampness | black spots on wall | mildew, musty smell | I21, I43 | R06 | J08 | First |
| I23 | pests | I found pests in my home | Insects or rodents in a unit or shared area | bugs in my bed | infestation, vermin | I26, I28 | R29 | J23 | Next |
| I24 | building-safety | Part of my building feels unsafe | Damaged stairs, wiring, or safety equipment | loose railing on stairs | building hazard, unsafe structure | I28, I26 | R05 | ~J06 | First |
| I25 | noise | Noise is disrupting my home | Persistent disturbances from nearby units or equipment | upstairs noise all night | loud neighbors, noise complaint | I13, I26 | R17 | J20 | Next |

## G05 Maintenance and repairs

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I26 | repair-request | I need something fixed | Making a first maintenance request | who do I tell about a leak | work order, maintenance request | I21, I27 | R13 | J07 | First |
| I27 | delayed-repairs | I asked but nothing was fixed | Following up on ignored or incomplete work | still broken after several calls | repair delay, unfinished repair | I26, I28 | R23 | J07 | First |
| I28 | inspection-request | I want someone to inspect my home | Looking for an independent conditions review | who checks housing problems | housing inspection, code complaint | I24, I27 | R15 | ~J07 | Next |
| I29 | repair-costs | Who pays for a repair? | Disputed repair charges or repayment for work | I paid the plumber myself | repair reimbursement, maintenance charge | I04, I18 | R04 | ~J05 | Next |

## G06 Landlord conduct

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I30 | unannounced-entry | My landlord comes in without asking | Access to the home without expected notice or consent | owner walked in again | unauthorized entry, surprise visit | I31, I32 | R33 | J19 | First |
| I31 | harassment | My landlord keeps threatening me | Repeated pressure, intimidation, or unwanted contact | manager keeps sending threats | landlord harassment, intimidation | I30, I43 | R39 | J16 | First |
| I32 | surveillance | I am worried about being watched | Cameras, monitoring, or recording around the rental | camera pointed at my window | tenant surveillance, recording concerns | I30, I31 | R38 | ~J16 | Next |
| I33 | utility-interference | My landlord turned off a utility | Suspected deliberate interruption of a household service | owner cut the power | landlord shutoff, service cutoff | I07, I19 | R05 | ~J06 | First |
| I34 | belongings | My belongings were moved or taken | Removal, storage, or access to personal items | my stuff is gone | property removal, missing possessions | I30, I31 | R37 | ~J09 | Next |

## G07 Housing discrimination

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I35 | unequal-screening | I think I was turned away unfairly | Possible bias during advertising, viewing, or application review | they stopped responding after meeting me | biased screening, rental denial | I36, I38 | R18 | ~J18 | Next |
| I36 | unequal-treatment | I am treated differently from other renters | Possible bias in charges, rules, or services during a tenancy | only my family pays this fee | unequal terms, discriminatory treatment | I04, I38 | R17 | ~J18 | Next |
| I37 | payment-source | My way of paying rent was rejected | A concern about rejected benefits or income sources | they won't take my voucher | voucher refusal, income source bias | I35, I46 | R15 | ~J18 | Later |
| I38 | discrimination-help | I want to report housing discrimination | Finding a complaint route or individual help for suspected bias | where to report unfair housing | fair housing complaint, bias report | I35, I36 | R18 | J18 | First |

## G08 Disability accommodations

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I39 | rule-change | I need a rule changed for a disability | An exception or adjustment to a housing policy | need parking closer to my door | reasonable accommodation, policy exception | I40, I42 | R32 | J17 | First |
| I40 | physical-changes | I need a change to my home | Physical access changes to a unit or common area | can I install grab bars | accessibility alteration, reasonable modification | I39, I29 | R31 | ~J17 | Next |
| I41 | assistance-animal | I need an animal despite a pet rule | Disability-related questions about keeping an animal | no pets but I need my dog | assistance animal, support animal | I39, I09 | R09 | ~J17 | Next |
| I42 | accessible-communication | I need information in another format | Disability-related communication with housing staff | need notices in large print | accessible notices, communication accommodation | I39, I38 | R34 | ~J17 | Next |

## G09 Tenant protections

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I43 | retaliation | Things got worse after I complained | Adverse treatment following a request or complaint | threatened after reporting mold | reprisal, landlord retaliation | I22, I31 | R06 | J08 | First |
| I44 | rent-limits | Are there local limits on rent? | Whether a rent regulation system may cover a rental | is my place rent controlled | rent stabilization, rent caps | I01, I10 | R10 | J15 | Next |
| I45 | tenant-organizing | We want to raise a concern together | Collective action or forming a tenant group | neighbors want to meet as tenants | tenant association, renters union | I43, I27 | R26 | ~J08 | Later |
| I46 | subsidy-review | My housing assistance is changing | Changes to an existing subsidy or review of participation | my voucher amount changed | subsidy adjustment, recertification | I37, I02 | R19 | ~J02 | Later |
| I47 | lot-rental | I rent the land under my home | Questions specific to renting a manufactured home site | park raised my lot rent | mobile home lot, space rental | I01, I08 | R42 | J25 | Later |

## G10 Eviction and housing displacement

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I48 | eviction-notice | I received a notice to leave | Understanding a demand to move or a warning about removal | paper says move out | notice to quit, eviction warning | I09, I52 | R27 | J21 | First |
| I49 | locked-out | I cannot get back into my home | Being denied access or finding changed locks | my key no longer works | lockout, changed locks | I34, I48 | R05 | J09 | First |
| I50 | urgent-relocation | I need somewhere else to stay | Immediate displacement after damage or loss of access | nowhere to sleep tonight | temporary housing, emergency relocation | I24, I49 | R05 | ~J09 | First |
| I51 | building-sale | My building is being sold | Concern about staying after a sale or foreclosure | new owner wants me out | ownership change, foreclosure displacement | I10, I16 | R25 | ~J21 | Next |

## G11 Housing court procedures

| ID | Slug | Title | Scope | Example search | Synonyms | Related | Requirement | Journey | Priority |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| I52 | court-papers | I received court papers | Identifying a case, court, or hearing from documents | got a summons about rent | housing summons, court complaint | I48, I53 | R10 | ~J22 | First |
| I53 | court-response | I need to respond to a case | Finding official response information and forms | where is the answer form | filing an answer, court reply | I52, I54 | R26 | ~J22 | Next |
| I54 | hearing-preparation | I have a housing hearing | Finding attendance details and preparation materials | first time in court | court appearance, hearing logistics | I52, I55 | R36 | J22 | First |
| I55 | court-access | I need help taking part in court | Locating interpretation or accessibility contacts for a proceeding | need an interpreter for court | court language access, hearing accommodations | I54, I42 | R10 | ~J22 | Next |
| I56 | court-decision | I received a court decision | Understanding a written outcome and finding help reviewing it | what does this judgment mean | court order, judgment review | I54, I50 | R27 | ~J21 | Next |

## Maintaining preparation guides

Each current ID has a [preparation file](../web/src/plans) named after the issue. Pair a practical preparation step with a fallback for missing records or uncertainty. Provide distinct questions for an adviser and a conditional follow-up to an existing issue. A follow-up adds a topic without replacing earlier selections. Related links in the catalog offer alternative starting points.

Keep prompts useful without disclosing personal information, making legal claims, predicting an outcome, or implying that paperwork is necessary to seek help. Use the [review desk](review-desk.md) for substantive guidance. Run the [catalog coverage checks](../web/src/Preparation.test.ts) when editing topics or links.
