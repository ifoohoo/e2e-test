# `e2e-test`

Framework-neutral E2E test specification skill family — covering E2E candidate screening, eight-dimensional specification authoring, 12-rule review, preview-first safe repair, five-state proof reconciliation, and opt-in real-browser Playwright generation and execution.

Repository: [github.com/ifoohoo/e2e-test](https://github.com/ifoohoo/e2e-test) | 中文文档：[README.zh-CN.md](README.zh-CN.md)

## Current Status and Qualification Boundary

**Stable `v0.2.2`** — the specification kernel (`help` / `default` / `author` / `review` / `repair`) is stable with `CANDIDATE_QUALIFIED` qualification, while the browser extension (`implement` / `execute`) remains experimental. Operational, method-forward, and release-artifact qualifications are independent evidence domains and never imply one another.

- `e2e-test-help`: Always-available read-only diagnostic skill with zero project writes and zero external side effects.
- `e2e-test`, `e2e-test-author`, `e2e-test-review`, `e2e-test-repair`: Stable kernel services that fail closed (`NOT_ENABLED`) without explicit project binding; `author` and `repair` produce isolated previews first and commit only after explicit user confirmation with a one-time handle.
- `e2e-test-implement`, `e2e-test-execute`: **Experimental** browser extension workflows (`artifact.e2e-test.browser.implement` and `artifact.e2e-test.browser.execute`), `NOT_ENABLED` by default and callable only under an explicit `ExtensionBinding`.
- Method-forward qualification remains `FORWARD_TRIALS_PENDING_CODEX` until genuine blind trials complete on both real hosts; release-artifact certification (`releaseArtifactCertification`) is `null`.
- Finding capabilities are governed exclusively by `assets/finding-capability-manifest.json`; `E2E-F-002`, `E2E-F-006`, and `E2E-F-010` are `implemented` via generic eight-dimension semantic detectors plus structured reviewer packets.
- Frozen Registry prerequisite and distribution: since `v0.2.1`, self-contained Ajv and TypeScript bundles close Git marketplace runtime dependencies so fresh Claude/Codex installs do not require a repository-local `node_modules`; `v0.2.2` aligns multi-host manifest descriptions, ships `adapters/codex/.codex-plugin/plugin.json`, fixes the Antigravity clone-and-copy command, and surfaces experimental browser extension status in routing and CLI diagnostics. It freezes the Gate B Registry prerequisite to `agent-method-registry@0.2.2` (GitHub tag `agent-method-registry-v0.2.2`, commit `2d15ae574e122c5dfabf245680b5a8de628d27e4`, npm integrity `sha512-uQbsnVLBkm2yeEIHdtHu8NUjgDgheYvNF8wZfvHpCSk7pnmGWW93P31fPmer9IowWmh2f55I5FguxX4czbxrvg==`). The Claude/Codex unified marketplace has been verified. Formal Gate B public attestation (`RELEASE_ATTESTED`) remains a separate subsequent milestone.
- Defaults to `NOT_ENABLED` and does not replace the generic `e2e` capability in `artifact-chain-assistant`.

<!-- release-skill:capability:external-write-boundary -->
> **Current boundary:** `v0.2.2` is the current stable release. The specification kernel (`help`/`default`/`author`/`review`/`repair`) is stable with `CANDIDATE_QUALIFIED` qualification; Gate B `RELEASE_ATTESTED` remains a separate subsequent milestone. The browser extension (`implement`/`execute`) is experimental and defaults to `NOT_ENABLED`. Method-forward qualification remains `FORWARD_TRIALS_PENDING_CODEX`; release-artifact certification is `null`. Every non-help service defaults to `NOT_ENABLED` and fails closed without explicit project binding.

<!-- release-skill:capability:safe-first-command -->
> **Start here:** run the read-only `e2e-test-help` diagnostic skill first after installation. It inspects current Gate B status, contract digests, and capabilities without writing files or triggering external actions. Business services (`e2e-test-author`, `e2e-test-review`, `e2e-test-repair`) default to `NOT_ENABLED` and require explicit project binding per [INSTALL.md](INSTALL.md).

## Capabilities

| Skill | Input | Output |
|---|---|---|
| **e2e-test-author** | Business requirements / PRD / scenario | E2E specification triple (`artifact.e2e-test@1` artifact + eight-dimension matrix + artifact package manifest) |
| **e2e-test-review** | Existing E2E specification artifact | Structured review report (findings, severity, repairability) across 12 rules |
| **e2e-test-repair** | Open findings from review report | Repaired specification preview + re-review result |
| **e2e-test-implement** (experimental) | Approved E2E specification | Playwright test code (preview → confirm → commit) |
| **e2e-test-execute** (experimental) | Implemented Playwright tests | Canonical result from real Chromium execution plus reporter/exit status, screenshot or trace references, network audit, resource facts, browser version, and cleanup receipt |

### Specification Kernel vs. Browser Extension

- The **specification kernel** (`author` / `review` / `repair`) operates purely on framework-neutral specification artifacts and proof bindings without generating test code.
- The **browser extension** (`implement` / `execute`) bridges approved specifications to runnable TypeScript + Playwright tests under an explicit `ExtensionBinding`. Before running, the executor re-verifies the frozen browser channel and browser version; the isolation host blocks non-allowlisted egress at the OS boundary and enforces cgroup/process-tree limits on duration, memory, and child processes. Any policy, resource, evidence, or cleanup violation fails closed and is never reported as passing.

### End-to-End Workflow Example

All invocations run through the host skill mechanism in Claude Code, Codex, or Google Antigravity:

```text
User: "Author an E2E test specification for the checkout flow"
→ e2e-test-author produces a zero-write preview (artifact.e2e-test@1 + 8D matrix + package manifest)
→ User confirms → one-time handle commits the triple into the authorized writeSet

User: "Review the specification"
→ e2e-test-review outputs structured findings (e.g., E2E-F-004, E2E-F-009)

User: "Repair the safe-fix findings"
→ e2e-test-repair produces a zero-write repair preview + re-review result, then commits on confirmation

User (with explicit ExtensionBinding configured):
  "Generate Playwright tests from the approved spec and run them in Chromium"
→ e2e-test-implement previews and commits Playwright tests
→ e2e-test-execute runs real Chromium and returns the canonical result, reporter/exit status, screenshot or trace references, network audit, resource facts, browser version, and cleanup status
```

## Installation and Quick Check

Install from the unified marketplace `ifoohoo/artifact-skill-set` (standalone npm installation is not used):

```bash
# Claude Code
claude plugin marketplace add ifoohoo/artifact-skill-set
claude plugin install e2e-test@artifact-skill-set

# Codex
codex plugin marketplace add ifoohoo/artifact-skill-set --ref main
codex plugin add e2e-test@artifact-skill-set

# Google Antigravity (clone public repository and copy the repository directory itself)
git clone https://github.com/ifoohoo/e2e-test.git
mkdir -p ~/.gemini/config/plugins
cp -R e2e-test ~/.gemini/config/plugins/e2e-test
```

Verify status (see [INSTALL.md](INSTALL.md) for binding setup):

```bash
node scripts/gate-status.mjs --json
# Or invoke the read-only diagnostic skill inside your host:
e2e-test-help
```

## Troubleshooting

- **`NOT_ENABLED` (fail-closed)**: Expected behavior until explicit project binding is configured per [INSTALL.md](INSTALL.md).
- **`CANDIDATE_QUALIFIED` / `FORWARD_TRIALS_PENDING_CODEX`**: Truthful Gate B candidate indicators showing operational qualification is complete while dual-host forward blind trials remain pending.
- **`GATE_FAILED` / `PARTIAL`**: Indicates a gate or evidence issue requiring manual inspection; never hand-edit files under `conformance/`.

## Architecture & License

- Conforms to Artifact Contract `artifact.e2e-test@1` and implements Skill Family API `artifact.e2e-test-family@1` with atomic family binding by default.
- Licensed under Apache-2.0 (`LICENSE` and `NOTICE`).
