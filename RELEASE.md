# AGDF Release Process

AGDF releases are coupled across the repository packages and public surfaces.
Use one version and one release tag for the whole release.

The [draft 0.34.1 notes](docs/releases/0.34.1.md) describe the planned startup and Codex
status corrections. Version preparation remains pending until the 0.34.0 release is tagged.

The [0.34.0 release notes](docs/releases/0.34.0.md) cover independent checks for critical changes,
review evidence and revision numbering.
The [0.33.1 release notes](docs/releases/0.33.1.md) cover recovery and revision review fixes.
The [0.33.0 release notes](docs/releases/0.33.0.md) introduce Meet PIT.
The [0.32.0 notes](docs/releases/0.32.0.md) cover work views and evidence in Cockpit and Companion.
The [0.31.0 notes](docs/releases/0.31.0.md) cover Companion Core and MCP continuation. The
[0.30.0 notes](docs/releases/0.30.0.md) document the project-model change. Registry publication
and native qualification retain their separate checks below.

## Release scope

A release includes:

- `create-agdf`
- `@agdf/mcp-server`
- `@agdf/cli`
- AGDF plugin manifests
- website package metadata
- generated package assets produced during package build

The `@agdf/mcp-server` and `@agdf/cli` packages both depend on the matching
`create-agdf` version. The server keeps its Node.js 22 MCP SDK closure separate,
while the CLI delegates command execution through the shared `create-agdf/cli` export.

## Prepare a version

From the repository root, run:

```bash
npm run set-version -- <version>
```

When advancing to a newer version, the current version must already have its exact local
`agdf-v<current-version>` tag. This prevents an untagged catalogue entry from silently becoming
historical compatibility evidence. A same-version catalogue repair remains possible without that
tag. Fetch the complete tag history before running the command; do not create a tag only to bypass
this check.

The script checks that `create-agdf@<version>`, `@agdf/mcp-server@<version>` and
`@agdf/cli@<version>` are not already published,
then updates the coupled package, plugin, site and OpenAI submission-source versions together with the
exact `plugins/agdf/meta/distribution-profile-history.json` release record. Do not edit these release
surfaces individually.

When the complete `distributionProfiles` contract is unchanged, the command reuses its existing
contract automatically. When it changed, the command performs no writes and reports
`profile_history_contract_review_required` with the proposed SHA-256 digest. Review the complete
contract, then deliberately rerun with that exact digest:

```bash
npm run set-version -- <version> --accept-profile-contract-digest <sha256>
```

The command stages and validates every target before replacement and maintains an owned recovery
journal plus exact backups while replacing files. If an earlier invocation was interrupted, the next
invocation restores or completes only that declared transaction and asks you to rerun the command.

Run the validation printed by the script before tagging:

```bash
npm --prefix packages/cli run smoke-test
npm --prefix packages/mcp-server test
npm --prefix packages/cli/distribution/agdf run smoke-test
node plugins/agdf/scripts/check-runtime-integrity.mjs
npm --prefix pages run build
```

`release:prepare` verifies the automatic snapshot, generated package copies and exact local
release-tag lineage. The exact current source version may be validated before its tag exists. Every
historical supported release still requires its immutable exact tag, and a present current tag must
also match. Never infer a record from an incoherent tag (notably `agdf-v0.14.0`), delete a record as
implicit deprecation or use a range. Retirement requires a separately reviewed compatibility design.

## Publish

Commit and push the versioned release changes first. Do not tag unpublished or
uncommitted local changes.

Publish with one tag:

```bash
git tag agdf-v<version>
git push origin agdf-v<version>
```

The `.github/workflows/publish-agdf.yml` workflow validates all three packages, then publishes
and waits for them in exact `create-agdf` -> `@agdf/mcp-server` -> `@agdf/cli` order in the same
workflow run. This avoids registry visibility races before dependent-package validation.

The repository secret `NPM_TOKEN` must have publish rights for `create-agdf`,
`@agdf/mcp-server` and `@agdf/cli`.
Native host qualification is voluntary and separate from publication, as described below.
The optional Codex CLI diagnostics workflow uses `CODEX_API_KEY` in the protected `codex-release` environment; those
diagnostics do not replace the mandatory native evidence.
The workflow uses `id-token: write` for npm provenance and currently supplies `NPM_TOKEN` for
publishing. Do not describe this as npm Trusted Publishing until the registry-side publisher
configuration and a real publish have been observed.

The publish workflow reports release readiness only after it verifies all three exact
package versions and that `@agdf/cli@latest` resolves to the same release version.
It then runs a disposable clean-client bootstrap smoke test using the documented
command shape. These checks are maintainer/CI evidence; they do not add flags or
parameters to the public bootstrap commands.

Before the first publish, the workflow reads all three exact registry versions. It starts only
when all three are absent. A retry after any package was published stops with a machine-readable
`published`, `absent` or `unknown` result for each version. A failed publish job reads the same
three versions again; registry timeouts and unexpected replies remain `unknown`.

For a partial or unknown result, verify the three exact versions in npm and inspect the failed
workflow run. Decide deliberately whether to complete the missing packages from the same tagged
sources or prepare a superseding version. Never unpublish automatically, and do not retry the tag
workflow as though it were an untouched release. Record each published package, version and
registry observation in the release handoff before calling the release complete.

Published MCP validation keeps the reviewed SDK lock, substituting only the exact published
`create-agdf` tarball and integrity for its checkout-local dependency locator. It restores the
checkout lock after installation, including after failure; transitive SDK versions never float.

The scoped, now manual-only `resume-agdf-0.20.0.yml` workflow completes the partial 0.20.0 publication from immutable
tag commit `21149673016c731fcf678c748f54ddbd8ffd9149`. Its separate repair checkout supplies only
test preparation and recovery orchestration. Every original published-MCP partition must pass,
and CI for the repair commit must be green. Before either missing-package upload, the rebuilt
`create-agdf` archive must contain exactly the published tar bytes, including paths and modes.
The npm download's SHA-512 integrity is verified before decompression; only gzip encoding may
differ across Node/zlib versions. Existing versions are never
uploaded again; unknown registry state, source drift or a payload mismatch stops recovery.
The workflow retains provenance, verifies all three exact versions and `@agdf/cli@latest`, then
runs the public bootstrap smoke test. It does not move the published tag or claim
native host qualification.

After both missing packages were uploaded, `verify-published-agdf-0.20.0.yml` provides a read-only
completion check. It verifies the successful source CI, all original MCP partitions and both upload
jobs, then rechecks registry identity/latest and runs the current bootstrap test harness against the
published packages. The harness supplies the current Codex inventory contract and setup Success
Card assertions; its isolated synthetic host is not native qualification. This does not republish
packages or rewrite the earlier failed bootstrap log.

### Native host qualification

Native CLI runs are voluntary qualification evidence, not a publication prerequisite. A new version
alone does not require another native run. On 2026-10-24 the maintainer explicitly removed this
publication dependency for 0.20.0 and future releases, replacing the initial version-only exception.
Repository CI, package contents, runtime integrity, version/registry checks, provenance and the public
bootstrap smoke test remain mandatory. The publish workflow states this boundary in its job summary.

Run native checks when host integration changes or when exact host qualification is needed. A claim
of native qualification still requires reviewed records for the actual candidate and tuple; the
standalone evidence validators, frozen tuples and scoped imports remain strict. The hostSupport
required_targets matrix defines what complete native qualification requires, not npm eligibility.

The final-candidate native CLI matrix for 0.20.0 remains incomplete. Earlier Codex/macOS and
Claude Code/Windows records retain their original candidate and tuple. They are not relabeled or
used as proof of the final release candidate, and completed records and returned bundles remain
unchanged. Missing native evidence is disclosed rather than converted into a pass. Publishing does
not establish native qualification, another operating system's support or human acceptance.

## Do not use legacy split tags

Do not use separate package release tags such as:

- `create-agdf-v<version>`
- `agdf-cli-v<version>`

Those tags can start independent workflows in parallel and reintroduce the
registry visibility race that the sequenced release workflow avoids.
