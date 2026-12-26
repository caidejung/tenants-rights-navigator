# Contributing

Read the [development standards](AGENTS.md) and [local setup](docs/development.md). The project owner has deferred license selection. Discuss contribution terms with the owner before submitting material for redistribution.

Use a development branch and associate the change with a requirement, tenant journey, and reproducible check in the [evidence map](docs/traceability.md). Keep each feature, its translations, and its regression tests together. Review the staged diff and use a capitalized commit subject such as `Fix: Preserve the selected county during a retry`.

Run `make release-check` against a dedicated local database. Start the API and frontend in separate terminals for `make e2e` and `make engines`. Record skipped checks, browser versions, and failures. Check keyboard navigation, focus after errors, narrow widths, and print output for affected paths.

## Research and language changes

Use the [research method](docs/legal-research.md) and [verification framework](docs/resource-verification.md). Include official links, pinpoint references, jurisdiction, dates, exceptions, and outstanding questions. Keep unverified leads outside the public catalog. Use isolated test fixtures for publication workflows. Ask a fluent reviewer to compare meaning, tone, and urgency in context.

Never attach tenant documents or personal details. Follow the [conduct policy](CODE_OF_CONDUCT.md) and [private reporting procedure](SECURITY.md).
