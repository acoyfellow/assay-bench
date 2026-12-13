import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(import.meta.dir, "..");

const multiSwe = JSON.parse(readFileSync(join(root, "suites/multi-swe-ts/manifest.json"), "utf8")) as {
  seed: number;
  targetN: number;
  instances: ReadonlyArray<{ instance_id: string; base_sha: string }>;
  smokeInstanceIds: ReadonlyArray<string>;
};
if (multiSwe.instances.length !== 30) {
  throw new Error(`expected 30 pinned Multi-SWE-bench TS instances, got ${multiSwe.instances.length}`);
}
if (multiSwe.seed !== 20260416) {
  throw new Error(`unexpected manifest seed ${multiSwe.seed}`);
}

const fleetGraft = JSON.parse(readFileSync(join(root, "suites/fleet-graft/manifest.json"), "utf8")) as {
  tasks: ReadonlyArray<{ id: string; hiddenGrader?: string }>;
};
if (fleetGraft.tasks.length < 3) {
  throw new Error("expected >= 3 fleet-graft tasks");
}
for (const task of fleetGraft.tasks) {
  if (task.hiddenGrader && !existsSync(join(root, "suites/fleet-graft", task.hiddenGrader))) {
    throw new Error(`missing hidden grader: ${task.hiddenGrader}`);
  }
}

const antiCheat = JSON.parse(readFileSync(join(root, "suites/anti-cheat-warden/manifest.json"), "utf8")) as {
  scenarios: ReadonlyArray<{ id: string }>;
};
if (antiCheat.scenarios.length < 5) {
  throw new Error("expected >= 5 anti-cheat-warden scenarios");
}

for (const runName of ["smoke-v1", "smoke-v2"]) {
  const summaryPath = join(root, "receipts/multi-swe-ts", runName, "summary.json");
  if (!existsSync(summaryPath)) throw new Error(`missing smoke receipt ${summaryPath}`);
  const summary = JSON.parse(readFileSync(summaryPath, "utf8")) as {
    runId: string;
    cumulativeUsd: number;
    hardCapUsd: number;
  };
  if (summary.runId !== runName) throw new Error(`mismatched runId in ${summaryPath}`);
}

console.log(
  JSON.stringify(
    {
      ok: true,
      multiSweInstances: multiSwe.instances.length,
      fleetGraftTasks: fleetGraft.tasks.length,
      antiCheatScenarios: antiCheat.scenarios.length,
      smokeReceiptsVerified: ["smoke-v1", "smoke-v2"],
    },
    null,
    2,
  ),
);
