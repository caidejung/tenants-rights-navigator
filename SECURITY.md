# Security and privacy reports

This project is in local development. No public release has a support commitment yet. Before public testing, designate a primary responder and backup, enable a private reporting channel, and verify delivery.

Use the repository’s private vulnerability reporting form if available. Otherwise request a private channel from the repository owner without disclosing sensitive details. Keep vulnerability details, tenant information, credentials, and database exports out of public issues. Provide the affected revision, impact, and a minimal reproduction using synthetic inputs.

## Incident response

1. Restrict access to the affected component. For unsafe guidance or referrals, have an authorized duty reviewer dispute the affected version and check public reads and printing.
2. Limit retained evidence to timestamps, affected versions, and necessary technical details. Restrict access, revoke exposed credentials, and preserve decision history.
3. Determine the exposure window and affected records. Coordinate notifications with responsible project and privacy staff. Document the basis for each decision.
4. Reproduce the problem with synthetic inputs, add a regression test, and review the correction independently. Use the [recovery procedure](docs/development.md) for suspected data loss.
5. Confirm public responses, permissions, and monitoring before restoring access. Record the incident privately, schedule follow-up work, and remove temporary evidence according to the approved retention plan.
