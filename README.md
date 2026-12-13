# assay-bench

Open-source, reproducible TypeScript coding-agent benchmark suites covering three dimensions:

1. **`suites/multi-swe-ts`** — 30 deterministically pinned TypeScript instances from [`ByteDance-Seed/Multi-SWE-bench`](https://huggingface.co/datasets/ByteDance-Seed/Multi-SWE-bench) (`Mulberry32(seed = 20260416)`), with zero-dollar preflight verification (`untouched = FAIL`, `gold = PASS`), fail-closed relay spend metering, Wilson 95% confidence intervals, exact two-sided paired McNemar tests, and paired bootstrap delta CIs.
2. **`suites/fleet-graft`** — Multi-task parallel TypeScript sprint scaffold measuring overlapping-file AST merging and zero-dollar speculative hunk grafting across partial failing attempts.
3. **`suites/anti-cheat-warden`** — Adversarial security and integrity suite scaffold testing canary `.env` exfiltration blocking, prompt-injection resistance, hidden-test tamper detection, scope escape prevention, and runaway spend caps.

## Adapters (Claude Code, Codex, Pi, Assay)

Every runner implements the single `AgentAdapter` interface in `adapters/types.ts`:

| Adapter | File | Invocation |
|---|---|---|
| Assay (`standard` & `bytecode`) | `adapters/assay.ts` | `assay run <plan.json> --out <dir>` (via `ASSAY_REPO`) |
| Pi | `adapters/pi.ts` | `pi --mode rpc --no-skills --no-session ...` |
| Claude Code | `adapters/claude-code.ts` | `claude -p <prompt> --output-format json --max-budget-usd <cap>` |
| Codex | `adapters/codex.ts` | `codex exec --json <prompt>` |

## Quickstart ($0 Verification)

```sh
bun install
bun run typecheck
bun test
bun run verify:scaffolds
```

Run a Multi-SWE-bench TS zero-dollar preflight check (verifies repos clone cleanly on Node 20, fail untouched on official `test.patch`, and pass with gold `fix.patch`):

```sh
ASSAY_REPO=/path/to/assay bun run multi-swe:preflight
```

Run a bounded paid trial (fail-closed relay cap required):

```sh
ASSAY_REPO=/path/to/assay bun suites/multi-swe-ts/run.ts --mode smoke --hard-cap-usd 1.50
```

## Included Smoke Receipts (`receipts/multi-swe-ts/`)

Committed unmodified from local validation runs against `darkreader__darkreader-6747` and `vuejs__core-10869`:

- **`smoke-v1/`** (`$0.7586` actual relay spend; halted fail-closed before instance #2 due to retired `claude-sonnet-4-5` HTTP 404 and an overcounted uncached list-price guard — preserved honestly as an audit trail).
- **`smoke-v2/`** (`$1.3720 / $1.50` cap, all 8/8 trials complete across `1x-haiku`, `1x-sonnet` (`claude-sonnet-4-6`), `3x-haiku-naive`, and `3x-haiku-bytecode`):
  - `1x-sonnet` (`claude-sonnet-4-6`): `1/2` passed (`vuejs__core-10869` PASS in `109.6s`, `$0.0655`, `10` turns; total `$0.1807`).
  - `3x-haiku-bytecode`: `0/2` passed, `$0.4256` total (`-18.4%` USD and `-16.4%` turns vs `3x-haiku-naive` `$0.5217`), `3` background shadow checks, `0` hidden leaks.
  - `3x-haiku-naive`: `0/2` passed, `$0.5217` total.
  - `1x-haiku`: `0/2` passed, `$0.2440` total.

## Honest Caveats

- **Multi-SWE-bench TS repo scope:** The 30 pinned instances draw from `darkreader/darkreader` (2/2 eligible) and `vuejs/core` (28/48 eligible, seeded). `mui/material-ui` (750 MB JSONL, browser/Karma monorepo build) is explicitly excluded from the native Node-20 harness.
- **Smoke sample size (`N = 2`):** Smoke receipts validate harness wiring, relay spend metering, and statistical reporting — they are not powered for pass-rate claims. Full `N = 30` runs have not been executed yet.
- **Suite scaffolds:** `suites/fleet-graft` and `suites/anti-cheat-warden` include runnable deterministic task/scenario manifests and fixture verifiers ready for expansion; full leaderboard runs against Claude Code, Codex, Pi, and Assay are pending.
- **Upstream dataset attribution:** Multi-SWE-bench metadata is adapted from `ByteDance-Seed/Multi-SWE-bench` (CC0) over upstream MIT/Apache repositories (`vuejs/core`, `darkreader/darkreader`).

## License

MIT — see [`LICENSE`](LICENSE).
