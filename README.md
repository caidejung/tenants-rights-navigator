# Tenant Rights Navigator

Tenant Rights Navigator is a public-interest software project for residential tenants in the United States. The goal is to help people understand rental issues, check which information applies where they rent, and find housing assistance without creating an account.

## Project status

This local prototype connects React and TypeScript to FastAPI and PostgreSQL. Choose a rental location and overlapping issues, read official documents, browse recent HUD publications, and print questions to take to an adviser. No account is required. The directory has no verified listings, and the navigator has no jurisdiction-specific legal guidance. An open-source license remains undecided.

## Run locally

Follow the [setup and testing guide](docs/development.md) to configure the database. Use `make setup`, start PostgreSQL, and run `make load`. Run `make sources` for the latest publication metadata and `make serve` for the [local site](http://127.0.0.1:8080). For [daily updates and review alerts](docs/source-monitoring.md), run `make monitor` in a separate terminal. See [development progress](docs/progress.md) for test evidence and remaining work.

## Try a tenant journey

Read the [tenant guide](docs/tenant-guide.md), or select **Guide** in the site for printable instructions in English, Spanish, French, and Simplified Chinese. Each rental issue has preparation notes and questions in all 4 languages. Some descriptions and source materials remain in English. Independent translation review is pending. The **Sources** page provides official reference links, a citation search, and recent HUD publications. These materials have a separate status from reviewed explanations.

Use **Rental location** to enter a ZIP code, search by city or county, or choose a state manually. Confirm the area before relying on the results. ZIP suggestions use a dated Census comparison and stay separate from legal coverage. **Reading options** adjusts text size, contrast, and spacing without saving a profile.

Open the navigator and choose “I see mold or smell dampness.” Use the follow-up prompt to add a concern about treatment after a complaint. The page keeps the questions separate. Open the directory to check both topics together. Clearing choices removes the selections from the current session.

After the site loads, you can search the included topics and prepare questions even if the issue list fails to refresh. See the [connection recovery guide](docs/tenant-guide.md#if-your-connection-drops) for retry and printing instructions.

The [preparation guides](web/src/plans) are editorial prompts. They do not establish legal protections. A recognized location can have no reviewed guidance or listings. The national starting points remain available when there is no local coverage. Browser tests use temporary responses to exercise populated referrals, eligibility comparisons, and reports.

## Nationwide objective

Recognize every county and county equivalent across all 50 states and the District of Columbia. For early planning, aim for reviewed guidance in roughly 20–25 jurisdictions and a directory of about 750 verified services. These estimates describe future work. Track geographic recognition, verified legal information, and verified assistance separately. The current location picker uses a dated Census snapshot.

See the [product vision](docs/product-vision.md), [scope](docs/scope.md), [roadmap](docs/roadmap.md), and [development standards](AGENTS.md).

## Research and governance

Use the [legal research method](docs/legal-research.md) to assess evidence and the [legal information standards](docs/legal-information.md) to decide what a tenant can see. The [resource verification framework](docs/resource-verification.md) explains how to confirm services and avoid duplicate listings. The [geographic data plan](docs/geographic-data.md) governs national recognition.

The [editorial lifecycle](docs/editorial-lifecycle.md) defines approval, review, and withdrawal. The [privacy standards](docs/privacy.md) and [proposed architecture](docs/architecture.md) describe how those decisions should carry through to public and administrative tools. Geographic data and issue descriptions are available locally. The [review desk](docs/review-desk.md) supports private drafting, independent verification, approval, withdrawal, and report triage in development. Real content still needs independent review.

## Proposed database design

Start with the [relational model](docs/database/model.md), [entity relationship diagrams](docs/database/relationships.md), and [data dictionary](docs/database/dictionary.md). The [architecture guide](docs/architecture.md) links the domain dictionaries and indexing strategy. These documents describe a proposed PostgreSQL design. The local schema implements a subset of this design.

## Product documentation

- [Product requirements](docs/product-requirements.md) — what tenants need at launch and how the platform could expand
- [Tenant journeys](docs/tenant-journeys.md) — hypothetical scenarios covering rental problems, barriers to access, and alternative ways to find help
- [Rental issues](docs/rental-issues.md) — how tenants describe rental problems and find related topics
- [Jurisdiction model](docs/jurisdiction-model.md) — how rental locations, legal authority, and service areas affect results
- [Coverage strategy](docs/coverage-strategy.md) — where to begin researching tenant protections and how to expand from Newark
- [Traceability and acceptance planning](docs/traceability.md) — how to check whether the proposed experience meets tenant needs

To follow a tenant's experience, start with J04 in the journeys. A former tenant looking for deposit help selects the wrong city. R03 describes how to correct the location without losing the topic, the catalog identifies the issue as I17, and T03B describes how to check that the previous city's results disappear.

## Local release and participation

![Navigator with a heating problem selected, location still optional, and shortcuts to questions, contacts, citations, and the checklist](docs/navigator.png)

Run `make release-check` after loading the database. Read the [development and recovery guide](docs/development.md), [contribution process](CONTRIBUTING.md), [conduct policy](CODE_OF_CONDUCT.md), [security policy](SECURITY.md), and [release history](CHANGELOG.md). Public participation and licensing decisions remain with the owner.

See [local release operations and API routes](docs/local-release.md) for coverage reports, service readiness, monitoring, and outstanding release gates.
