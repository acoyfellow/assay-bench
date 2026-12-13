import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { ALL_ADAPTERS } from "../adapters/index.ts";
import { mcnemarExact, pairedBootstrapDeltaCI, percentile, wilson95 } from "../harness/stats.ts";

const root = resolve(import.meta.dir, "..");

describe("assay-bench harness, manifests, adapters, and receipts", () => {
  test("statistical primitives match known reference values", () => {
    const ci = wilson95(15, 30);
    expect(ci.rate).toBe(50);
    expect(ci.low).toBeGreaterThan(32);
    expect(ci.high).toBeLessThan(68);

    const mc = mcnemarExact([
      { first: true, second: false },
      { first: true, second: false },
      { first: true, second: false },
      { first: true, second: false },
      { first: true, second: false },
      { first: true, second: false },
      { first: true, second: true },
    ]);
    expect(mc.bOnlyFirst).toBe(6);
    expect(mc.cOnlySecond).toBe(0);
    expect(mc.pValue).toBeCloseTo(0.03125, 4);

    expect(percentile([10, 20, 30, 40, 50], 50)).toBe(30);
    expect(percentile([10, 20, 30, 40, 50], 90)).toBe(50);

    const boot = pairedBootstrapDeltaCI([-0.1, -0.2, -0.15, -0.05]);
    expect(boot.meanDelta).toBeCloseTo(-0.125, 4);
    expect(boot.low).toBeLessThanOrEqual(boot.meanDelta);
    expect(boot.high).toBeGreaterThanOrEqual(boot.meanDelta);
  });

  test("Multi-SWE-bench TS manifest pins exactly 30 instances with seed 20260416", () => {
    const manifest = JSON.parse(
      readFileSync(join(root, "suites/multi-swe-ts/manifest.json"), "utf8"),
    ) as {
      seed: number;
      smokeInstanceIds: string[];
      instances: Array<{ instance_id: string; base_sha: string; test_files: string[] }>;
    };
    expect(manifest.seed).toBe(20260416);
    expect(manifest.instances.length).toBe(30);
    expect(manifest.smokeInstanceIds).toEqual(["vuejs__core-10869", "darkreader__darkreader-6747"]);
    for (const inst of manifest.instances) {
      expect(inst.base_sha).toMatch(/^[0-9a-f]{40}$/);
      expect(inst.test_files.length).toBeGreaterThan(0);
    }
  });

  test("all 5 agent adapters construct deterministic CLI invocations", () => {
    expect(ALL_ADAPTERS.map((a) => a.name)).toEqual([
      "assay",
      "assay-bytecode",
      "pi",
      "claude-code",
      "codex",
    ]);
    for (const adapter of ALL_ADAPTERS) {
      const cmd = adapter.buildCommand({
        taskId: "t1",
        workdir: "/tmp/repo",
        prompt: "fix bug",
        model: "claude-haiku-4-5",
        budgetUsd: 0.25,
        timeoutMs: 60_000,
      });
      expect(cmd.length).toBeGreaterThanOrEqual(3);
    }
  });

  test("smoke-v1 and smoke-v2 receipts are committed and consistent", () => {
    const v1 = JSON.parse(
      readFileSync(join(root, "receipts/multi-swe-ts/smoke-v1/summary.json"), "utf8"),
    ) as { budgetExhausted: boolean };
    const v2 = JSON.parse(
      readFileSync(join(root, "receipts/multi-swe-ts/smoke-v2/summary.json"), "utf8"),
    ) as {
      budgetExhausted: boolean;
      cumulativeUsd: number;
      hardCapUsd: number;
      byArm: Record<string, { trials: number; passed: number; totalShadowChecks: number }>;
    };
    expect(v1.budgetExhausted).toBe(true);
    expect(v2.budgetExhausted).toBe(false);
    expect(v2.cumulativeUsd).toBeLessThanOrEqual(v2.hardCapUsd);
    expect(v2.byArm["1x-sonnet"]?.passed).toBe(1);
    expect(v2.byArm["3x-haiku-bytecode"]?.totalShadowChecks).toBeGreaterThan(0);
    expect(existsSync(join(root, "LICENSE"))).toBe(true);
  });
});
