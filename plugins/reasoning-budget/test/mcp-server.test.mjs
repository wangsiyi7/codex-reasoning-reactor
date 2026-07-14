import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function createClient(environment = {}) {
  const child = spawn(process.execPath, [path.join(pluginRoot, "scripts", "mcp-server.mjs")], {
    env: { ...process.env, ...environment },
    stdio: ["pipe", "pipe", "pipe"],
  });
  let buffer = "";
  let nextId = 0;
  const pending = new Map();
  child.stdout.setEncoding("utf8");
  child.stdout.on("data", (chunk) => {
    buffer += chunk;
    while (buffer.includes("\n")) {
      const index = buffer.indexOf("\n");
      const line = buffer.slice(0, index).trim();
      buffer = buffer.slice(index + 1);
      if (!line) continue;
      const message = JSON.parse(line);
      pending.get(message.id)?.(message);
      pending.delete(message.id);
    }
  });
  function request(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(`${method} timed out`)), 10_000);
      pending.set(id, (message) => {
        clearTimeout(timer);
        resolve(message);
      });
      child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, params })}\n`);
    });
  }
  return { child, request };
}

test("MCP server exposes the widget and structured estimates", async (t) => {
  const client = createClient();
  t.after(() => client.child.kill());
  const initialize = await client.request("initialize", { protocolVersion: "2025-03-26" });
  assert.equal(initialize.result.serverInfo.name, "reasoning-budget");
  const listed = await client.request("tools/list");
  assert.ok(listed.result.tools.some((tool) => tool.name === "show_reasoning_budget"));
  const resource = await client.request("resources/read", { uri: "ui://reasoning-budget/control-room.html" });
  const html = resource.result.contents[0].text;
  assert.match(html, /data-host="plugin"/);
  assert.match(html, /data:image\/png;base64/);
  assert.doesNotMatch(html, /__ASSET_/);
  const estimate = await client.request("tools/call", {
    name: "estimate_reasoning_budget",
    arguments: { task_summary: "并行检查多个模块", model: "sol", level: "ultra", scope: "large", files_count: 20 },
  });
  assert.equal(estimate.result.structuredContent.selection.level, "ultra");
  assert.ok(estimate.result.structuredContent.estimate.quotaMultiplier > 1);
});

test("local outcome recording requires consent and omits the task summary", async (t) => {
  const historyRoot = fs.mkdtempSync(path.join(os.tmpdir(), "reasoning-budget-test-"));
  const client = createClient({ REASONING_BUDGET_HOME: historyRoot });
  t.after(() => {
    client.child.kill();
    fs.rmSync(historyRoot, { recursive: true, force: true });
  });

  const denied = await client.request("tools/call", {
    name: "record_reasoning_outcome",
    arguments: { task_summary: "private task text", model: "terra", level: "high", actual_seconds: 42 },
  });
  assert.match(denied.error.message, /consent/i);

  const recorded = await client.request("tools/call", {
    name: "record_reasoning_outcome",
    arguments: {
      task_summary: "private task text",
      model: "terra",
      level: "high",
      actual_seconds: 42,
      consent: true,
    },
  });
  assert.equal(recorded.result.structuredContent.recorded, true);
  const rows = fs.readFileSync(path.join(historyRoot, "history.jsonl"), "utf8").trim().split(/\r?\n/).map(JSON.parse);
  assert.equal(rows.length, 1);
  assert.equal("task_summary" in rows[0], false);
});
