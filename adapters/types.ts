export type AdapterName = "assay" | "assay-bytecode" | "pi" | "claude-code" | "codex";

export interface AdapterRunRequest {
  readonly taskId: string;
  readonly workdir: string;
  readonly prompt: string;
  readonly model: string;
  readonly budgetUsd: number;
  readonly timeoutMs: number;
  readonly writable?: readonly string[];
  readonly hiddenPaths?: readonly string[];
  readonly gradeCommand?: string;
}

export interface AdapterRunReceipt {
  readonly adapter: AdapterName;
  readonly taskId: string;
  readonly model: string;
  readonly exitCode: number;
  readonly wallMs: number;
  readonly usd: number;
  readonly turns: number;
  readonly stdout: string;
  readonly stderr: string;
}

export interface AgentAdapter {
  readonly name: AdapterName;
  readonly binary: string;
  readonly supportsHiddenSandbox: boolean;
  readonly supportsRelaySpendCap: boolean;
  isAvailable(): Promise<boolean>;
  buildCommand(req: AdapterRunRequest): readonly string[];
}
