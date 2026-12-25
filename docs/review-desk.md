# Local review desk

Use only in an isolated development environment. No logins or grants ship with the project. The commands check the PostgreSQL session login against unexpired editorial_permission rows. A database administrator must manage grants outside the app, using a separate authenticated login per person. Specify login, role, exact scope, and expiration with time zone. Scope is US for federal material, a geographic code for state or county material, or * for all areas except when granting legal review. Multiple areas require multiple grants or a permitted wildcard.

These checks protect the commands. A database owner or someone with direct insert access could bypass them. Never share database credentials or give untrusted staff direct database access. Production requires a restricted service identity, authenticated staff identities, audited grant management, and independent security review. Do not grant review access to a shared development account.

## Steps

Use `.venv/bin/python -m navigator.desk ACTION KIND KEY VERSION`. KIND is guidance or program. Use a stable lowercase key. Use the exact latest version and a concise `--reason` for each decision. Keep private details out of shell history, reasons, and files.

| Action | Role | Procedure |
| --- | --- | --- |
| draft | author | Append a JSON file path and reason. Use version 0 for a new item. A correction immediately hides the prior version. |
| show | reader | Inspect the exact submitted text, sources, scope, and history. Omit the reason. |
| verify | legal or provider | Check the evidence independently. Add a time-zone-aware ISO timestamp with `--due` inside all applicable limits. |
| approve | editor | Confirm qualifications, exceptions, contact safety, accessibility, and the public wording. |
| publish | publisher | Check the approved version, then inspect the public response and its alternatives. |
| dispute or withdraw | duty | Suppress the version. Restoration requires a fresh draft and all reviews. |

Use the [content definitions](../navigator/content.py) for input fields. Program drafts include a complete intake snapshot in entry. The key and operator must match private intake. Compare all other fields to primary evidence, including changes from intake. Guidance covers 1 issue and 1 scope per statement. Only use current general material. Omit individual deadlines, historical interpretation, unresolved conflicts, partial service territories, and services whose access varies by route.

Use `.venv/bin/python -m navigator.queue` with global reader permission daily. Check unresolved drafts, upcoming deadlines within 7 days, blocked scopes, and overdue items. Follow the [editorial lifecycle](editorial-lifecycle.md) for escalation. The register cannot discover source changes independently. If a source changes, inspect all dependent versions and withdraw unsafe content immediately. No automatic alerts or qualification checks exist.
