# SKULLNRUM V1.0 — integration checkpoint

Created 2026-12-20.

## Baseline

- Restore branch: `checkpoint/v1.0` at `4dc7544845550002241ab22bb2267362cf99f699`.
- Integration branch: `release/v1.0-integration`.
- The main branch is not modified by this checkpoint.
- Approved public design reference: `SKULLNRUM-V3-siren-fade.html`.
- SHA-256 of the exact standalone preview: `440b654236b36a699054d6952d75b7129eadef799329e3aa68f241a49e36f56c`.
- The standalone preview is preserved separately; this commit does not deploy or import its bytes.

## Design freeze

Retain the original artwork, public navigation, sun-to-Pirate Music transition, album art and handwritten title, subtle two-stage skull interaction, and fixed-distance siren with water micro-motion and recurring fade. Keep the Crew entry connected to the existing Inscription design. No unauthorized artwork regeneration or visual redesign.

## Release gates

- [ ] Integrate the approved preview into the existing guarded site, with no regression of existing features.
- [ ] Verify invitation-only registration, unique names, email confirmation, sign-in, password recovery, MFA, and account restriction flows.
- [ ] Verify Crew functionality, relic persistence, restricted playback and live streaming.
- [ ] Review authorization, storage, security headers, abuse controls and dependency security.
- [ ] Verify backup and restore procedures in an isolated environment.
- [ ] Confirm official music links, legal notices, accessibility and mobile/desktop behavior.
- [ ] Approve the release candidate before merging or deploying.

A branch is a source-code restore point, not a database or storage backup. Do not publish credentials, private member data, invitations, or unreleased recordings in this public repository.
