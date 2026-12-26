# Maintaining official sources

The worker reads public documents without any tenant input. A successful check updates publisher metadata. An independent reviewer must still decide whether a change affects guidance or services. The [review desk](review-desk.md) is the only supported release path for explanations and referrals.

## Run and schedule

After [setup](development.md), use the same database settings as the local API. Start from the repository root. Use a single scheduler per database.

| Task | Command | What to check |
| --- | --- | --- |
| Collect once | `make sources` | The HUD publication count and an outcome per document |
| Collect now and repeat | `make monitor` | Leave the foreground process running. It waits 24 hours after each pass and retries database errors after 15 minutes. Stop with Ctrl+C. |
| Inspect gaps and recent changes | `.venv/bin/python -m navigator.source_report --days 7` | Exit 1 with findings or 0 with none. Exit 2 indicates invalid arguments or a database error. Check standard error before paging a content reviewer. A clean run cannot certify coverage. |
| Inspect blocked content | `.venv/bin/python -m navigator.queue` | Requires global reader access. Compare blocked versions with the report and check expiring reviews. |

The local worker stops with the process. For recurring operation across restarts, use a scheduler on a maintained host with persistent PostgreSQL and a private environment file. An example cron entry follows. Replace the directory with the absolute checkout path. Install only under the designated operator account. Configure delivery of job errors and output to the responsible team. Do not also run the foreground worker.

```cron
15 6 * * * cd /srv/tenant-rights-navigator && .venv/bin/python -m navigator.monitor && .venv/bin/python -m navigator.source_report --days 2
```

For a machine-readable report, add `--json` to the report command. The output includes the UTC start and end of the reporting window and the list of findings. Both formats use the same exit codes.

The schedule uses the host's time zone. Run the report independently if a scan fails. Monitor the scheduler itself for missed runs. No hosted job, restart service, or notification destination ships enabled.

## What refreshes

- **Federal Register** — The [HUD feed](../navigator/register.py) requests up to 50 recent entries using the [Federal Register API](https://www.federalregister.gov/developers/documentation/api/v1). Each entry must include agency 228, an accepted type, a publication date no later than the UTC check date, a unique document number, and a matching GovInfo PDF destination. The site updates titles, publication dates, document numbers, types, and PDF links automatically. It does not download or interpret the PDFs. A failed or overdue batch leaves the [agency index](https://www.federalregister.gov/agencies/housing-and-urban-development-department) available. The report flags consecutive successful batches with no shared document numbers. Compare the full index across those dates to check for missed publications. Overlapping batches can still miss updates.
- **U.S. Code** — The [citation index](../navigator/references.py) links to sections and paragraphs on the House site. The worker checks section identity and indexed anchors, reads the publisher's currency statement, extracts public law numbers from the source credit, and compares normalized statutory text and the list of credits. See [§ 3604 source credit](https://uscode.house.gov/us/usc/t42/s3604/#sourcecredit). A change in the currency line alone does not change the text digest. Editorial notes, amendment details outside the body, and future effective dates require manual review.
- **New Jersey and Newark** — The [monitor](../navigator/monitor.py) compares each PDF as a whole and checks selected HTML pages by normalized text. Multiple pinpoints share a check. Revalidate printed pages and PDF offsets after any revision. Formatting alone can change a digest.
- **Manual references** — [HUD state pages](https://www.hud.gov/states), national assistance links, and evidence outside the curated monitor list need separate checks. New laws and local policies can appear elsewhere. Keep independent agency, court, legislative, and municipal watch lists under the [research method](legal-research.md).

The worker rejects redirects and uses 12-second socket timeouts. It caps a document at 8 MiB and the Register response at 2,000,000 bytes. It stores dated hashes, outcomes, publisher metadata, and publication snapshots. Check results are separate from signed decisions. Review retention and storage growth before hosting.

## Respond to a change

1. Check the report daily. It compares successful Register batches against the previous available snapshot. The initial batch establishes a baseline. A newly seen or revised entry is a research lead. Check scope, amendment history, status, and effective dates directly with the publisher. Record unresolved questions before changing text.
2. Investigate pending, unavailable, or stale documents. Check the original destination manually, including redirects, anti-automation blocks, renamed pages, and layout changes. Preserve the failed observation. Never bypass access restrictions or mark a manual visit as a successful scan.
3. For indexed URLs, the [dependency check](../navigator/dependencies.py) strips fragments and requires an exact base URL match, including the query string. Missing checks, failures, and observations older than 48 hours block dependent versions. A detected change blocks earlier evidence even after the next successful check. Restored access can clear a temporary outage if no change was detected and all approvals remain current. URL aliases and newly discovered documents require manual dependency review.
4. Review affected versions and any summaries, alternative links, and translations. Dispute unsafe records promptly. Capture fresh evidence, draft a new version, and require independent verification, approval, and publication. Never replace wording simply because an alert appeared. Confirm the result in the public feed, directory, and print view.
5. When adding a source, confirm the official destination, issuer, pinpoint, issue codes, and scope. Add an index entry and tests, check the response manually, run a baseline, and review failures. A new monitor must never accept arbitrary tenant or staff URLs.

The Sources view refreshes its metadata every 15 minutes and when the tab becomes visible. Public guidance and referrals have separate refresh and expiry checks. An offline page or printed copy may outlive a correction.

## Locate affected drafts and publications

Use `.venv/bin/python -m navigator.audit` with global reader permission after each scan. Review evidence_alerts alongside the public source report. Each finding identifies the current version, risk, and citation position starting at 1. Use the [review desk](review-desk.md) to inspect the exact source. Invalid submissions require inspection of the whole version. Withdrawn and disputed versions stay in history.

An unavailable check and an earlier source change can both require attention. A later successful scan cannot clear the change without fresh evidence. Check dates on manual citations even when the monitor has no entry. An empty alert list does not establish accuracy or replace editorial review.
