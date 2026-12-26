# Local release operations

Run [setup](development.md) and `make load` against a dedicated local PostgreSQL database. Run `make release-check` to lint, type-check, test, build, and exercise a temporary loopback preview. The preview sends 20 requests per route with 4 workers and reports the nearest-rank 95th percentile in milliseconds. It checks privacy headers and matching geographic editions. No external traffic or tenant inputs are necessary for this exercise.

For browser checks, start `make api` and `make web` separately. From web, install the browser engines with `npx playwright install chromium firefox webkit`. From the root, use `make e2e` for Chromium against the development servers. Avoid editing files during the run because automatic reloads can reset selections and focus.

Run `make engines` against the loaded local database for journey, privacy, and source checks in Chromium, Firefox, and WebKit. This command builds the site, runs the release probes, and launches browser tests against a temporary loopback preview with the compiled site's security headers. It needs no separate web or API process. On macOS, it creates a disposable browser home so Firefox can initialize without an existing profile. Use [recovery checks](development.md) with an isolated Compose instance before any publication decision.

## Public API

The [FastAPI routes](../navigator/api.py) use JSON. Open `/openapi.json` on the local preview for the generated field definitions. The browser retrieves shared datasets and filters in memory. Exclude search phrases, addresses, screening responses, and ZIP entries from URLs, request bodies, and server logs.

| GET path | Interpretation |
| --- | --- |
| /api/health | Database connectivity |
| /api/ready | Active geography with a county and a loaded issue catalog. Review other data layers separately. |
| /api/issues | Topic identifiers, examples, search terms, and related topics |
| /api/locations | Active state and county records |
| /api/municipalities | Place points and county intersections |
| /api/postal | Dated area suggestions requiring confirmation |
| /api/resources | Current published service versions |
| /api/guidance | Current approved and published explanations |
| /api/sources | Citation metadata and observation status |
| /api/publications | Recent HUD publication metadata when current |

For a correction, POST JSON to `/api/reports` with `X-Navigator-Report: 1`, a content length of at most 4,096 bytes, and only kind, key, version, and reason. The accepted reasons are contact, scope, outdated, and access. A 204 confirms receipt. Refresh after 409. A 429 indicates a shared worker limit of 120 attempts per minute. This local safeguard uses no tenant identity. Before hosting, test service-wide abuse controls and enforce body limits at ingress.

## Monitoring and triage

Use `.venv/bin/python -m navigator.coverage_report` for recognized areas and current public coverage. With `--previous EDITION`, review added, removed, and changed codes against an installed earlier edition. Name and county membership changes are visible. Boundary shapes and legal succession still need independent research. A service covering multiple areas counts once in the total and once per matching area.

For R12 and R43, add `--area 34 --area 34013 --issue I17` to the coverage report to compare state and county records for a topic. Repeat either option to expand the pilot. Omitting issue filters includes the full loaded catalog. The denominator counts distinct requested area and topic combinations. Divide with_guidance or with_services by planned_pairs separately. Only explicit matches count. A state record cannot fill a county gap. Check procedure counts separately before planning court journeys. These counts measure publication, not adequacy or availability.

The [HUD research packets](../research/hud) contain dated links, source hashes, topics, and open review questions. Anyone with repository access can read them. They are excluded from public service results. From the repository root, run `.venv/bin/python -m navigator.reconcile` to revisit only the fixed HUD state pages. Supply `--archive DIRECTORY` for a local replay with state codes as filenames, such as 34.html. Exit 1 flags changed or unavailable pages. Other candidates can include previously rejected links. Check each provider, jurisdiction, and primary authority independently before using [private intake](review-desk.md).

Run the [source worker](source-monitoring.md) daily. Schedule the HUD reconciliation separately and route nonzero exits to a responsible maintainer. A global reader can use `.venv/bin/python -m navigator.audit --days 7` to examine open reports, upcoming reviews, likely duplicates, and fields changed since the previous submission. Duplicate candidates share an operator and normalized title. Review both records before taking action. The audit omits private text. Use the review desk for exact evidence and decisions.

## Release gates

Use distinct authenticated database logins for reviewers. Keep database ownership and migration privileges separate from runtime access. Before hosting, test restricted grants, monitoring delivery, private incident escalation, backup recovery, translation fidelity, screen reader navigation, and review deadlines. See the [incident procedure](../SECURITY.md). The owner has authorized local release preparation only.
