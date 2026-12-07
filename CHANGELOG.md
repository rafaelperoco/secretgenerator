# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.3.0](https://github.com/rafaelperoco/secretgenerator/compare/v2.2.2...v2.3.0) (2026-12-07)


### Added

* copy buttons, auto-rotating generator, and Playwright e2e tests ([#242](https://github.com/rafaelperoco/secretgenerator/issues/242)) ([fe2c11f](https://github.com/rafaelperoco/secretgenerator/commit/fe2c11f6681a444910d2204caf42adc5c3b09f52))


### Fixed

* correct version and install list in llms.txt, publish the JSON Schema ([#243](https://github.com/rafaelperoco/secretgenerator/issues/243)) ([b2494c5](https://github.com/rafaelperoco/secretgenerator/commit/b2494c5afa095d7c2a9886a6f6c323c650878813))

## [2.2.2](https://github.com/rafaelperoco/secretgenerator/compare/v2.2.1...v2.2.2) (2026-12-04)


### Fixed

* **deps:** bump cross-spawn from 7.0.6 to 7.1.2 in /mcp ([#236](https://github.com/rafaelperoco/secretgenerator/issues/236)) ([c80e2ec](https://github.com/rafaelperoco/secretgenerator/commit/c80e2eca5065f0312f128ad96b033c82fb525346))

## [2.2.1](https://github.com/rafaelperoco/secretgenerator/compare/v2.2.0...v2.2.1) (2026-12-04)


### Fixed

* **deps:** bump Go toolchain to 1.26.11 for CVE-2026-111943 ([#233](https://github.com/rafaelperoco/secretgenerator/issues/233)) ([1f41628](https://github.com/rafaelperoco/secretgenerator/commit/1f416281b9d2524cbf21b5bd99d9ed454402ba0d))

## [2.2.0](https://github.com/rafaelperoco/secretgenerator/compare/v2.1.0...v2.2.0) (2026-12-03)


### Added

* post-quantum strength reporting and --pq-category enforcement ([#232](https://github.com/rafaelperoco/secretgenerator/issues/232)) ([104e257](https://github.com/rafaelperoco/secretgenerator/commit/104e257b58b44d7e0e468f5574e6d442bab0c773))


### Fixed

* **deps:** bump @hono/node-server from 2.0.12 to 2.1.5 in /mcp ([#198](https://github.com/rafaelperoco/secretgenerator/issues/198)) ([22687d5](https://github.com/rafaelperoco/secretgenerator/commit/22687d5d815fdc31a9b7dd8405b754f1063e4dca))
* **deps:** bump @hono/node-server from 2.1.5 to 2.1.8 in /mcp ([#212](https://github.com/rafaelperoco/secretgenerator/issues/212)) ([1395ebe](https://github.com/rafaelperoco/secretgenerator/commit/1395ebed90126f93dd5192573c513170d0b828af))
* **deps:** bump @modelcontextprotocol/sdk from 1.32.1 to 1.32.2 in /mcp ([#200](https://github.com/rafaelperoco/secretgenerator/issues/200)) ([b9bcd39](https://github.com/rafaelperoco/secretgenerator/commit/b9bcd39732d0831088cabe63c4da82c6a056bdbc))
* **deps:** bump body-parser from 2.3.0 to 2.4.0 in /mcp ([#196](https://github.com/rafaelperoco/secretgenerator/issues/196)) ([dcbf0e5](https://github.com/rafaelperoco/secretgenerator/commit/dcbf0e569a36e62f9b0c5ba8ccf0f7c69eab47a3))
* **deps:** bump fast-uri from 3.1.8 to 3.1.9 in /mcp ([#197](https://github.com/rafaelperoco/secretgenerator/issues/197)) ([72d3054](https://github.com/rafaelperoco/secretgenerator/commit/72d30540d8fb2c7e28191f8c3f2de34d08a3cd7a))
* **deps:** bump github.com/spf13/pflag from 1.0.10 to 1.1.0 ([#204](https://github.com/rafaelperoco/secretgenerator/issues/204)) ([31aac04](https://github.com/rafaelperoco/secretgenerator/commit/31aac043530a431a46211838569983384cdf56f6))
* **deps:** bump hono from 4.13.10 to 4.13.13 in /mcp ([#186](https://github.com/rafaelperoco/secretgenerator/issues/186)) ([cc24004](https://github.com/rafaelperoco/secretgenerator/commit/cc24004b427836dfeec72c5fefb16034c8e21a56))
* **deps:** bump hono from 4.13.13 to 4.13.18 in /mcp ([#213](https://github.com/rafaelperoco/secretgenerator/issues/213)) ([bc217d3](https://github.com/rafaelperoco/secretgenerator/commit/bc217d32cb18b93efce383cb0c49f1f6174e0b56))
* **deps:** bump ip-address from 10.7.2 to 10.7.4 in /mcp ([#195](https://github.com/rafaelperoco/secretgenerator/issues/195)) ([3f1f95c](https://github.com/rafaelperoco/secretgenerator/commit/3f1f95c0accff70715522f120b2cb77cd31a9dd8))
* **deps:** bump zod from 4.4.2 to 4.6.7 in /mcp ([#194](https://github.com/rafaelperoco/secretgenerator/issues/194)) ([fd33159](https://github.com/rafaelperoco/secretgenerator/commit/fd331599abe8c2fd74c83436f0afa520b04f00ae))
* read the release manifest from the repo root during the site build ([#182](https://github.com/rafaelperoco/secretgenerator/issues/182)) ([77e5c05](https://github.com/rafaelperoco/secretgenerator/commit/77e5c056febb2501cb796d5c05d7d3b897bee393))

## [Unreleased]

## [2.1.0](https://github.com/rafaelperoco/secretgenerator/compare/v2.0.0...v2.1.0) (2026-10-14)


### Added

- `--help-json` persistent flag (root + every subcommand). Emits a
  machine-readable JSON description of the command, its flags (name,
  type, default, description, shorthand), inherited global flags, and
  recursive subcommand tree. Defaults are returned as native JSON types
  (boolean, integer, number, string) rather than stringified — agents
  doing strict type checking can rely on the shape directly. The output
  follows an OpenAPI-parameter-like layout so any agent already familiar
  with OpenAPI introspects without learning a new schema. Versioned
  independently of the credential output schema via
  `help_json_schema_version`.
- Structured error output in `--json` mode. When generation fails, the CLI
  emits a schema-v1 envelope with a populated `error` object containing a
  stable `code` (`E_INVALID_ARGS`, `E_ENTROPY_TOO_LOW`, `E_RNG_FAILURE`,
  `E_CHARSET_EMPTY`, `E_CLASS_IMPOSSIBLE`), an English `message`, and an
  optional curated `hint` with one-line remediation. Stderr stays silent
  in JSON mode so agents see exactly one machine-readable artifact.
  Plain mode (without `--json`) keeps the legacy stderr+exit-code
  behavior unchanged.
- `error` field added to `schemas/output-v1.json` (additive, non-breaking).
- `audit.NewError` and the `Error` struct in `internal/audit` for
  programmatic construction.
- E2E coverage for every error path under `--json`.
* add PyPI and crates.io wrappers ([#27](https://github.com/rafaelperoco/secretgenerator/issues/27)) ([ef01ca0](https://github.com/rafaelperoco/secretgenerator/commit/ef01ca0b62352a01d59856f43d935eee86ea3678))
* expand site install grid with all 8 registries ([#32](https://github.com/rafaelperoco/secretgenerator/issues/32)) ([99a6c57](https://github.com/rafaelperoco/secretgenerator/commit/99a6c57d5ad7c5b7242f493717eda62f6838ea73))
* per-subcommand pages on the website ([#30](https://github.com/rafaelperoco/secretgenerator/issues/30)) ([bc8dd33](https://github.com/rafaelperoco/secretgenerator/commit/bc8dd3350b1159ae2646bc661ca81cba3c8deaa8))
* rename PyPI distribution to secretgenerator-py ([#29](https://github.com/rafaelperoco/secretgenerator/issues/29)) ([7cf5f39](https://github.com/rafaelperoco/secretgenerator/commit/7cf5f391a46aa9ac3881546da04c5914c777712a))
* sitemap.xml and releases.xml RSS feed ([#31](https://github.com/rafaelperoco/secretgenerator/issues/31)) ([f58f061](https://github.com/rafaelperoco/secretgenerator/commit/f58f06126a1fac23b0d7fe1b841d2c969156935e))


### Fixed

- `entropy` counts Unicode code points. A multi-byte character was
  previously counted once per UTF-8 byte, so the reported upper bound
  was higher than the character model allows.
- Generation sizes are capped (password and API-key body 4096,
  secret 1 MiB, passphrase 256 words, PIN 32 digits) so an unbounded
  agent request cannot exhaust memory.
- The WASM/MCP path treats an explicit `minEntropyBits: 0` as "disable
  the floor", matching the CLI flag. Omitting the field still applies
  the default floor.
- `pin --audit-log` warns that SHA-256 of a short PIN is reversible by
  exhaustive search.
- The npm installer rejects a non-semver `SECRETGENERATOR_VERSION` and
  refuses archive members that escape the install directory. Zip
  extraction no longer interpolates paths into PowerShell. On Windows
  the installer uses the system `tar`, which reads zip archives, and
  passes a relative archive path so a drive letter is not a remote host.
* count entropy in runes and cap generation size ([#164](https://github.com/rafaelperoco/secretgenerator/issues/164)) ([675b194](https://github.com/rafaelperoco/secretgenerator/commit/675b194ba4c9686352913f4b8e94de3a35828b3e))
* **mcp:** override @hono/node-server to 2.0.12 ([#82](https://github.com/rafaelperoco/secretgenerator/issues/82)) ([17f322e](https://github.com/rafaelperoco/secretgenerator/commit/17f322e90a23acb1278277a87cb2bd6a8ead26ed))
* patch high npm vulns, pin codeql fully, restore npm dependabot ([#67](https://github.com/rafaelperoco/secretgenerator/issues/67)) ([083b68f](https://github.com/rafaelperoco/secretgenerator/commit/083b68f5c0110db0115b315259ec4f402173b417))

## [2.0.0] — 2026-04-29

This is a complete rewrite of secretgenerator into an auditable standard for
random credential generation by AI agents and automated systems. **Not
backwards compatible with v1.**

### Added

- Six subcommands: `password`, `passphrase`, `secret`, `api-key`, `pin`, `entropy`.
  See [docs/SUBCOMMANDS.md](docs/SUBCOMMANDS.md).
- Stable schema-v1 JSON output contract with `--json`. See [docs/SCHEMA.md](docs/SCHEMA.md)
  and [schemas/output-v1.json](schemas/output-v1.json).
- Per-subcommand entropy floors aligned with NIST SP 800-63B-4 and NIST SP
  800-131A Rev. 3:
  - `password`: 80 bits
  - `passphrase`: 80 bits
  - `secret`: 128 bits (NIST 2030 target)
  - `api-key`: 128 bits
  - `pin`: 0 bits (gated behind explicit `--acknowledge-low-entropy`)
- `--require-classes lower,upper,digit,symbol` for guaranteed character class
  composition via rejection sampling.
- `--allow-weak` to bypass entropy floors with an audit-recorded warning.
- `--audit-log <path>` for redacted JSONL logging (mode 0600). Plaintext
  passwords are never written; SHA-256 fingerprints are recorded for
  correlation.
- `--stdin-params` to read flags as JSON from stdin (avoids leaking sensitive
  flags through `ps(1)`).
- `--require-schema-version <n>` to pin the output schema version.
- `--show-crack-time` to include time-to-break estimates under named attacker
  profiles in the JSON output.
- 10 versioned charsets: `lower-v1`, `upper-v1`, `digit-v1`, `symbol-v1`,
  `alpha-v1`, `alphanum-v1`, `alphanum-symbols-v1`, `numeric-v1`, `hex-v1`,
  `base62-v1`. Charset IDs are part of the audit contract.
- `--exclude` now applied **before** generation, so the requested length is
  always honored. (v1 had a bug where exclusion happened post-generation.)
- Embedded EFF Large Wordlist (7776 words, CC-BY-3.0) for `passphrase`,
  with SHA-256 verification at process start.
- DataGenetics 2012 weak-PIN blocklist (top 20) + structural rejection rules
  (sequences, repetitions, calendar years) for `pin`.
- Public Go API at `pkg/keygen` with stability promise.
- Distroless multi-arch container image at `ghcr.io/rafaelperoco/secretgenerator`.
- SLSA Level 3 build provenance.
- Cosign keyless signatures (Sigstore/Fulcio) on all release artifacts.
- CycloneDX/SPDX SBOMs with each release archive.
- Trivy CVE scanning gates in the release pipeline; daily filesystem scans
  upload to the GitHub Security tab.
- Comprehensive test suite:
  - Unit tests at ≥90% aggregate coverage.
  - Chi-squared uniformity tests at N=1M samples per charset (build tag `stats`).
  - Fuzz tests on `--exclude` and `IsWeakPIN` (3M-11M execs in 10s each, no failures).
  - E2E tests against the compiled binary covering all exit codes.
- Documentation: `SECURITY.md`, `docs/CRYPTO.md`, `docs/SCHEMA.md`,
  `docs/SUBCOMMANDS.md`, `docs/AUDIT.md`, `CONTRIBUTING.md`.

### Fixed

- v1 bug where `--exclude` shrank the output length (filter applied
  post-generation): a request for 20 chars excluding all lowercase produced
  fewer than 20 chars. Now exclusion modifies the charset before generation
  and the requested length is exact.
- v1 silent RNG-failure degradation (errors caused `continue`, producing
  shorter passwords). Now any entropy-source failure aborts with exit code 4
  and a descriptive error.

### Removed

- v1 flags `--letters` (`-l`) and `--special` (`-s`). Replaced by `--charset`
  (`-c`) with named, versioned identifiers.
- v1 binary name `pwdgen`. The binary is `secretgenerator`.

### Changed

- Module path: `module main` → `github.com/rafaelperoco/secretgenerator`.
- Minimum Go version: 1.23.
- Build flags: `-trimpath -buildvcs=true` for reproducible builds.

### Migration from v1

| v1                     | v2                                                           |
| ---------------------- | ------------------------------------------------------------ |
| `pwdgen`               | `secretgenerator`                                            |
| `pwdgen -l -n 20`      | `secretgenerator -c alphanum-v1 -n 20`                       |
| `pwdgen -s -n 20`      | `secretgenerator -c alphanum-symbols-v1 -n 20`               |
| `pwdgen -e 0Ol1 -n 20` | `secretgenerator -e 0Ol1 -n 20` (now produces exactly 20)    |
| (no equivalent)        | `secretgenerator passphrase` (8-word EFF, ~103 bits)         |
| (no equivalent)        | `secretgenerator secret` (32 bytes base64url, machine-grade) |

The v1.x branch is end of life. No further releases.

## [1.0.0] — 2024-XX-XX

Original implementation. End of life with the v2.0.0 release. Use v2.x.
