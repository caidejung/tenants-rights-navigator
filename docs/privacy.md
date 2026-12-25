# Tenant privacy and data minimization

Core browsing, guided help, location selection, search, printing, and referral access must work without an account. These are proposed design constraints for R19–R21 and R37–R40. Use the [NIST Privacy Framework](https://www.nist.gov/privacy-framework) to structure risk review and [OWASP logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html) when reviewing diagnostic data. No compliance audit has occurred.

## Current browser behavior

The location dialog uses a national index. The typed ZIP, city, and county search terms stay in component memory and disappear when the dialog closes. The server can observe that public choices were requested. It receives no ZIP lookup parameter. The browser keeps the selected area, issues, checklist, and reading settings in memory until cleared or reloaded. Language persists through clearing for continued access and resets on reload. The site does not call an external translation or geocoding service. Applying a provider language filter is separate from choosing the interface language.

## Decisions before collection

For every proposed field, document the task, less sensitive alternative, purpose, recipient, storage location, access roles, retention limit, deletion method, and owner. Default to omission. Require privacy review before a new field, external processor, or analytics event is enabled. If purpose or deletion cannot be demonstrated, leave the collection disabled.

Do not request tenant names, contact details, exact residential addresses, landlord identities, case numbers, immigration information, diagnoses, disability records, financial documents, leases, or uploads. Never request proof on a provider's behalf. Use user-selected service needs without inferring a protected characteristic. Treat even a topic and a small location together as sensitive.

| Interaction | Minimum necessary information | Limits |
| --- | --- | --- |
| Guided questions | Optional issue and task choices with an unsure path | Avoid case narratives. Explain each optional question and permit correction or skipping. |
| Location | Selected state, county, or locality for the rental | Let people browse without a choice. Avoid device tracking, exact addresses, and external geocoding of raw input. Drop typed text after selection. |
| Eligibility | Display provider criteria first. Prefer optional self-comparison with broad ranges in memory. | Never retain income or sensitive answers. If a criterion requires sensitive disclosure, direct the tenant to the provider without asking. |
| Search | Short service or issue terms for the current request | Warn against personal details. Treat unexpected text as sensitive. Exclude raw and hashed queries from history, logs, and analytics. |
| Accessibility and language | Requested format, language, or intake route | Keep preferences temporary. Do not infer identity or retain a disability profile. |
| Reports | Public record ID, version, and reason code | No reporter identity, attachments, narrative, tenant session link, or location history |
| Referrals | An intentional visit to a reviewed public destination | Show the destination and explain that the provider controls its own intake. Suppress referrers and tracking parameters. Never forward answers or prefill an external form. |

Distinguish aligned, potentially conflicting, and unknown criteria. Show which provider term is involved and how to confirm it. Never convert an unanswered question into approval or disqualification. Retain the full geographically appropriate directory after skipping or leaving screening (J02).

## Storage and retention boundaries

- Keep tenant choices in volatile memory only for the active task. Discard server request inputs when processing ends. Exclude answers and selected locations from URLs, browser persistence, shared caches, backups, and diagnostic snapshots. Avoid third-party scripts, embedded intake forms, and session replay.
- Provide a clear action on every path. Cancel pending work, invalidate late responses, and reset inputs, errors, results, and print previews. Check reload and back navigation. Explain that clearing cannot erase browser history, downloads, paper copies, or activity on another site (J09, J12, J16).
- Keep optional analytics off by default. If approved, use broad aggregate task counts without personal identifiers, precise timestamps, query text, or combinations of topic and locality. Suppress small groups and differencing risks. Require an approved aggregation threshold and deletion schedule before collection. Use controlled queries for relevance evaluation.
- Permit only reviewed diagnostic fields such as operation type, coarse duration, and error class. Exclude full URLs, payloads, raw IP addresses, credentials, cookies, and user-supplied text from retained tenant logs, including proxy, crash, and monitoring systems. Disable any sink that cannot meet the policy.
- Separate authenticated staff tools from public sessions. Require individual staff credentials, multifactor authentication, least privilege, and periodic access review. Limit editorial audit events to accountable staff IDs and content decisions. Protect stored evidence and network traffic, restrict exports, and revoke access on role changes.
- Set and approve retention limits for staff audits, provider confirmations, reports, and operational aggregates before enabling those stores. Document deletion across copies, vendors, and backup rotation. Test restoration against deletion records. Keep tenant inputs out of editorial history entirely.

## Verification and incidents

Exercise T37–T40 with distinctive synthetic inputs. Inspect requests, browser storage, referral traffic, analytics, and logs across successful, failed, canceled, and retried tasks. Repeat after configuration changes. Confirm staff cannot reconstruct a tenant session from reports or audit data.

If exposure is suspected, stop the affected collection or transfer, restrict access, and notify the responsible privacy and security leads. Record scope without duplicating sensitive content. Assess affected copies, notification obligations, and safe deletion with qualified reviewers. Document remediation, repeat the failed checks, and require approval before restoring the affected path.
