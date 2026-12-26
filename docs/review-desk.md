# Local review desk

Use only in an isolated development environment. No logins or grants ship with the project. The commands check the PostgreSQL session login against unexpired editorial_permission rows. A database administrator must manage grants outside the app, using a separate authenticated login per person. Specify login, role, exact scope, and expiration with time zone. Scope is US for federal material, a geographic code for state, county, or place material, or * for all areas except when granting legal review. Multiple areas require multiple grants or a permitted wildcard.

These checks protect the commands. A database owner or someone with direct insert access could bypass them. Never share database credentials or give untrusted staff direct database access. Production requires a restricted service identity, authenticated staff identities, audited grant management, and independent security review. Do not grant review access to a shared development account.

## Steps

Use `.venv/bin/python -m navigator.desk ACTION KIND KEY VERSION`. KIND is guidance or program. Use a stable lowercase key. Use the exact latest version and a concise `--reason` for each decision. Keep private details out of shell history, reasons, and files.

| Action | Role | Procedure |
| --- | --- | --- |
| draft | author | Append a JSON file path and reason. Use version 0 for a new item. A correction immediately hides the prior version. |
| show | reader | Inspect the exact submitted text, sources, scope, and history. Omit the reason. |
| compare | reader | Add `--baseline VERSION` to compare an earlier submission with the selected version. |
| verify | legal or provider | Check the evidence independently. Add a time-zone-aware ISO timestamp with `--due` inside all applicable limits. |
| approve | editor | Confirm qualifications, exceptions, contact safety, accessibility, and the public wording. |
| publish | publisher | Check the approved version, then inspect the public response and its alternatives. |
| dispute or withdraw | duty | Suppress the version. Restoration requires a fresh draft and all reviews. |

Before verifying a correction, inspect changes to scope, citations, and eligibility. The comparison requires access to both versions. List positions start at 0, so reordering entries may display several changes. A missing before or after field indicates an addition or removal. Use show to review both decision histories, even when the content is identical. Keep comparison output private.

Use the [content definitions](../navigator/content.py) for input fields. Program drafts include a complete intake snapshot in entry. The key and operator must match private intake. Compare all other fields to primary evidence, including changes from intake. Guidance covers 1 issue and 1 scope per statement. Only use current general material. Omit individual deadlines, historical interpretation, unresolved conflicts, unmapped service territories, and services whose access varies by route.

For a program covering only the portion of a place within specified counties, list the place in private intake and supply `county_limits` on the program draft. Map each restricted place code to a nonempty list of county codes. Confirm each intersection with direct provider evidence. Do not include its state or the specified counties as separate whole areas. Reviewers need permission for both levels. Omitting a limit asserts whole-place coverage, so compare revisions before approval. Do not approximate neighborhoods, street boundaries, or ZIP territories with this feature.

Use `.venv/bin/python -m navigator.queue` with global reader permission daily. Check unresolved drafts, upcoming deadlines within 7 days, blocked scopes, and overdue items. Follow the [editorial lifecycle](editorial-lifecycle.md) for escalation. Use the [source report](source-monitoring.md) alongside the register. Indexed source failures and detected changes can block publication. If a source changes, inspect all dependent versions and withdraw unsafe content immediately. Operators must arrange alert delivery and verify reviewer qualifications independently.

## Triage a correction report

Use `.venv/bin/python -m navigator.reports` with global reader access. The report list shows the receipt time, record type, key, version, and selected reason. Open reports with the same reference and reason collapse into a single item. No name, search, screening answer, or narrative belongs in a report.

An unconfirmed report does not change publication state. Inspect the referenced version and any replacement. Use the duty role to dispute or withdraw unsafe material immediately. Confirm any corrections independently and repeat the release process. Only then use `.venv/bin/python -m navigator.reports --resolve ID --reason SUMMARY` with duty access to record the investigation outcome. Resolution alone cannot restore a version.

The public endpoint requires a custom request header and a current public reference. Before public use, provide abuse controls, a staffed escalation route, and a tested retention policy. The development server does not provide these safeguards.
