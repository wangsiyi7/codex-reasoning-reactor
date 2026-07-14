import assert from "node:assert/strict";
import test from "node:test";

import { estimateBudget, LEVELS, MODELS, summarizeProfiles } from "../scripts/budget-engine.mjs";

test("defines three models and six semantically distinct levels", () => {
  assert.deepEqual(MODELS.map((model) => model.key), ["luna", "terra", "sol"]);
  assert.deepEqual(LEVELS.map((level) => level.key), ["low", "medium", "high", "xhigh", "max", "ultra"]);
  assert.equal(LEVELS.at(-1).parallelAgents, 3);
  assert.match(LEVELS.at(-1).semantics, /子代理/);
  assert.equal(summarizeProfiles().models.length * summarizeProfiles().levels.length, 18);
});

test("Ultra trades quota for parallel wall-clock time", () => {
  const input = { task_summary: "并行检查多个模块并分别运行测试", model: "sol", scope: "large", files_count: 24, parallelizable: true };
  const max = estimateBudget({ ...input, level: "max" });
  const ultra = estimateBudget({ ...input, level: "ultra" });
  assert.ok(ultra.estimate.quotaMultiplier > max.estimate.quotaMultiplier);
  assert.ok(ultra.estimate.midpointSeconds < max.estimate.midpointSeconds);
});

test("warns when Ultra is selected for a serial task", () => {
  const estimate = estimateBudget({ task_summary: "修复一个明确的拼写错误", model: "terra", level: "ultra", scope: "tiny", parallelizable: false });
  assert.match(estimate.guidance, /Max/);
  assert.equal(estimate.estimate.confidence, "低");
  assert.match(estimate.disclaimer, /估算/);
});
