# Local development

Run from the repository root on a non-main branch. Use a local development database without personal data. The current workflow targets macOS or Linux with Make, uv, Python 3.12–3.14, Node.js 24 or 26, npm, and PostgreSQL 17. Docker Compose is optional if a local PostgreSQL server is available.

## Set up a private environment

Install the locked dependencies with `make setup`. If uv needs a particular interpreter, set `UV_PYTHON=3.14`. For the Compose path, create a local environment file once. The command below refuses to replace an existing file.

```sh
(umask 077 && set -C && printf 'POSTGRES_PASSWORD=%s\n' "$(openssl rand -hex 24)" > .env)
docker compose up -d --wait
make load
```

Compose binds the database to loopback on port 55432. The default database and user are both named `navigator`. For a separate local installation, skip Compose and supply POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB, POSTGRES_USER, and POSTGRES_PASSWORD through the environment or an untracked root .env. Use a dedicated database with schema creation rights. Never expose these settings to Vite. Do not run the import or tests against shared or production data.

`make load` upgrades to the Alembic head, loads the [maintained issue catalog](rental-issues.md), and installs the pinned [Census inputs](geographic-data.md). The initial download requires network access. Allow reruns with the same files. If a checksum differs, stop and review the release. Do not bypass the digest comparison. The catalog loader owns the search terms and related links and replaces those sets transactionally. Manage them through the catalog, not direct database edits.

For a checkout from before ZIP lookup, run `make load` again. It applies the postal migration, reconciles county and place inputs, and runs `.venv/bin/python -m navigator.postal`. The postal step downloads 2 pinned [Census relationship files](geographic-data.md) and can safely repeat with unchanged inputs. Check that `/api/postal` returns the active edition and the national index with no query parameters. A missing index should leave manual selection usable.

## Build the issue list

Vite runs `python3` at startup to read the [issue taxonomy](rental-issues.md) through the same [parser](../navigator/catalog_source.py) used by database intake. The parser uses the Python standard library. Make sure `python3` is on the build machine’s PATH. After changing the taxonomy, reload the database catalog with `.venv/bin/python -m navigator.catalog`, restart Vite, and rebuild the site. The [catalog comparison](../tests/test_catalog.py) checks the bundled fields against a freshly loaded API response.

The interface starts with the bundled topics and replaces them when the issue API returns a valid catalog. A failed request, an empty list, or malformed entries trigger a retry notice. The bundle contains no approved guidance, service listings, or tenant selections. A working site connection is still required for initial page delivery.

## Run the site

For the compiled site, run `make sources` to collect public metadata and `make serve` to build and serve the app on [port 8080](http://127.0.0.1:8080). Test [health](http://127.0.0.1:8080/api/health), [sources](http://127.0.0.1:8080/api/sources), and [publications](http://127.0.0.1:8080/api/publications). Restart the preview after code changes. The compiled site uses a single origin and disables device location access. See [source monitoring](source-monitoring.md) for daily updates and failed checks.

For live frontend edits, run `make api` and `make web` in separate terminals. Open [the local frontend](http://127.0.0.1:5173). The API listens on loopback port 8000 with request logging disabled. Vite proxies /api to that port. These are development servers. No production hosting or authentication configuration is included.

Try the deposit journey. Select a rental state and county, choose the deposit question, and explore options. Change the state and check that the old county clears while the issue remains selected. The directory starts empty. Its national links are external starting points.

Stop each server with Ctrl+C. If using Compose, `docker compose stop` preserves the database volume.

## Check a change

- `make check` runs Ruff, mypy, Alembic drift detection, pytest, ESLint, Prettier, Vitest, TypeScript, and the production bundle build. Run after loading the database. The full national check skips if the default local reference cache is absent.
- `make format` applies Ruff and Prettier formatting.
- Install Chromium with `(cd web && npx playwright install chromium)`. With the loaded API and frontend running, use `make e2e`. The current browser checks assume an empty public directory and a loaded catalog. They exercise local pages and do not submit external applications.
- For a schema change, inspect and test the generated Alembic revision, including its downgrade, before committing it. The migration test exercises reversal in a temporary schema and rolls it back. Never rehearse downgrades against working data.

## Local directory intake

Global readers use `.venv/bin/python -m navigator.intake --list` to inspect submissions. The CLI accepts `--submit .local/submission.json` or `--withdraw PROGRAM_KEY`. Submission requires author access across the declared territory. Submission files must contain public provider information only. Keep them out of Git. For exact input constraints see [Submission](../navigator/intake.py).

| JSON fields | Meaning |
| --- | --- |
| key, operator | Distinct program and organization identifiers using lowercase letters, digits, or hyphens |
| name, website | Operator name and official HTTPS page, consistent across submissions |
| title, description, service | Offering name, scope, and service label |
| intake_url, evidence_url | Public HTTPS contact and verification leads without credentials |
| edition, areas, issues | Active edition as text, list of geographic codes as strings, and list of catalog IDs |
| eligibility | Optional published criteria, omitted when unknown |

Use a distinct key per offering. Intake records candidate areas, a single operator per submission, and a web intake method. Specify place restrictions by county in the reviewed program draft. Omit territories that cannot be expressed accurately. Submission never publishes a record. Follow the [review desk](review-desk.md) for separate editorial actions. Permanent withdrawal requires global duty permission. Never insert approval rows manually.

## Local recovery rehearsal

For the dedicated Compose database after loading the geographic catalog, run `make recovery-check`. The script saves a private custom-format archive under `.local/backups`, restores it into a new database, checks the migration, issues, active release, and postal data, and removes the rehearsal database. A completed archive remains available for recovery even if validation fails. Never attach archives to issue reports. Store retained copies on encrypted storage with restricted access. Remove local copies after testing unless the operator has an approved retention plan.

For recovery, stop writers, preserve the failed database, restore a trusted archive into a fresh database with matching PostgreSQL tools, and review staff grants before allowing access. Check the migration head, catalog totals, editorial decisions, and correction queue against the backup record. Run the local release checks before redirecting the application. If verification fails, keep publication disabled and investigate using the original database and a separate copy of the archive.
