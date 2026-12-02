# IMVO SYSTEMS engineering standard

## Change workflow
- Inspect the current branch, existing project instructions, dependencies and production configuration before editing.
- Work on a dedicated branch; keep changes narrowly scoped and preserve approved designs and behavior.
- Open a pull request with test results, risk assessment and rollback instructions. Do not enable automatic merging or deploy production merely to test a change.
- Require successful applicable checks and review before merging. Inspect the current base commit and deployment triggers; reconcile concurrent edits.
- Use staging, preview environments or local fixtures. Do not mutate production data during testing.

## Security and privacy
- Never commit real credentials, personal data exports, payment details or environment files. Keep credentials in the approved secret store.
- Use least-privilege workflow permissions, pinned third-party dependencies and redacted logs. Avoid passing production secrets to PR workflows.
- Review Gitleaks failures privately. A pattern match is not proof of a live secret. Confirm, rotate/revoke if real, and investigate use. Never paste secret values into issues, comments or chat.
- Review Dependabot updates individually or in small groups; major changes require compatibility tests. Keep package manifests and lockfiles synchronized.
- Do not weaken a test or ignore a security finding simply to obtain a green check.

## Release and recovery
- Record the tested commit, existing production deployment and rollback target before release.
- Verify build, project-specific regression checks, browser behavior and critical business flows in a non-production environment.
- Deploy through the existing approved hosting integration; confirm the deployed revision and smoke-test critical pages.
- If validation fails, stop and investigate; use the hosting platform's verified rollback process if a deployment regresses. Database rollbacks require a separate data-preservation plan.
- Monitor error rates, latency and business-critical workflows; avoid sending sensitive data to monitoring services.

## AI development
- Follow existing AGENTS.md and project-specific instructions. This document supplements them; it does not grant permission to change infrastructure, secrets or live data.
- Do not claim tests, deploys, fixes or approvals that have not been verified.
- Record unresolved blockers and distinguish proposed changes from merged and deployed changes.

## Project-specific verification
Validate desktop/mobile pages, CMS content and image loading; retain approved studio design. Run Cloudflare build and existing studio/systems checks.
