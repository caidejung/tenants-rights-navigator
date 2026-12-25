# Development progress

## Milestone plan

The starting point is the [relational design](database/model.md) and [acceptance plan](traceability.md). No working product was present at the start. Aim for a locally tested path from county selection and issue discovery to an explicit coverage result. Keep unverified directory records private. Do not release legal guidance during this milestone.

| Workstream | Weight | Evidence needed for full credit |
| --- | --- | --- |
| Platform and operations | 15% | Repeatable setup, migrations, tests, secure deployment, recovery, and monitoring |
| Navigation and catalog (R01–R06, R42) | 15% | Guided and independent use, actionable paths, urgent exits, and overlapping issues |
| Location (R07–R12, R43) | 15% | Reconciled national recognition, reviewed boundaries, and local scope |
| Directory and matching (R13–R24) | 20% | Verified reach, referrals, eligibility, relevant search, and distance |
| Legal information and review (R25–R30) | 20% | Current sourced guidance, qualified approval, and dependable withdrawal |
| Access, privacy, and administration (R31–R41) | 15% | Accessible journeys, failure recovery, data minimization, and safe staff operations |

Score each area from 0 to 1. Allow roughly a quarter for a tested foundation, half for a connected primary workflow, three quarters for representative data and exception handling, and full credit after operational validation. Multiply each fraction by its weight. Scores are engineering estimates. Documents, commit totals, and unsupported UI do not earn delivery credit.

## Implementation order

1. Establish local environments, security boundaries, and test infrastructure.
2. Build the catalog, geographic release process, and private directory intake against PostgreSQL.
3. Connect the tenant experience to read-only public data and test failures, recovery, and privacy.
4. Record measured results and remaining risks before another assignment.

See the [roadmap](roadmap.md) for the longer-term research and expansion sequence.
