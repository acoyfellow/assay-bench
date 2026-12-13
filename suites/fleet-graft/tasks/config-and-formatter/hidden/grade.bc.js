const { config } = workspace.load("src/config.ts");
const { formatUsd } = workspace.load("src/format.ts");

assert.equal(config.retries, 3);
assert.equal(config.timeoutMs, 5000);
assert.equal(formatUsd(12.5), "$12.50");
assert.equal(formatUsd(0), "$0.00");
