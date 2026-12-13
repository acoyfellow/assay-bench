import { existsSync } from "node:fs";
import { resolve } from "node:path";
import type { AdapterRunRequest, AgentAdapter } from "./types.ts";

const which = async (bin: string): Promise<boolean> => {
  const proc = Bun.spawn(["which", bin], { stdout: "pipe", stderr: "pipe" });
  return (await proc.exited) === 0;
};

export const resolveAssayCli = (): string => {
  const repo = process.env.ASSAY_REPO ?? resolve(import.meta.dir, "../../assay");
  return resolve(repo, "packages/runner/src/cli.ts");
};

export const createAssayAdapter = (bytecode: boolean): AgentAdapter => ({
  name: bytecode ? "assay-bytecode" : "assay",
  binary: "bun",
  supportsHiddenSandbox: true,
  supportsRelaySpendCap: true,
  async isAvailable(): Promise<boolean> {
    return (await which("bun")) && existsSync(resolveAssayCli());
  },
  buildCommand(req: AdapterRunRequest): readonly string[] {
    return [
      "bun",
      "run",
      resolveAssayCli(),
      req.prompt,
      "--cwd",
      req.workdir,
      "--model",
      req.model,
      "--budget",
      req.budgetUsd.toFixed(2),
      ...(req.gradeCommand ? ["--test", req.gradeCommand] : []),
    ];
  },
});

export const piAdapter: AgentAdapter = {
  name: "pi",
  binary: "pi",
  supportsHiddenSandbox: false,
  supportsRelaySpendCap: false,
  isAvailable: () => which("pi"),
  buildCommand(req: AdapterRunRequest): readonly string[] {
    return ["pi", "--mode", "rpc", "--no-skills", "--no-session", "--model", req.model, req.prompt];
  },
};

export const claudeCodeAdapter: AgentAdapter = {
  name: "claude-code",
  binary: "claude",
  supportsHiddenSandbox: false,
  supportsRelaySpendCap: false,
  isAvailable: () => which("claude"),
  buildCommand(req: AdapterRunRequest): readonly string[] {
    return [
      "claude",
      "-p",
      req.prompt,
      "--model",
      req.model,
      "--output-format",
      "json",
      "--max-budget-usd",
      req.budgetUsd.toFixed(2),
    ];
  },
};

export const codexAdapter: AgentAdapter = {
  name: "codex",
  binary: "codex",
  supportsHiddenSandbox: false,
  supportsRelaySpendCap: false,
  isAvailable: () => which("codex"),
  buildCommand(req: AdapterRunRequest): readonly string[] {
    return ["codex", "exec", "--json", "--model", req.model, req.prompt];
  },
};

export const ALL_ADAPTERS: readonly AgentAdapter[] = [
  createAssayAdapter(false),
  createAssayAdapter(true),
  piAdapter,
  claudeCodeAdapter,
  codexAdapter,
];
