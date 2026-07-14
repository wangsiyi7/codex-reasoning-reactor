#!/usr/bin/env node
import fsp from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { estimateBudget, summarizeProfiles } from "./budget-engine.mjs";
import { materializeWidgetHtml, TEMPLATE_URI } from "./widget-resource.mjs";

const historyRoot = process.env.REASONING_BUDGET_HOME || path.join(os.homedir(), ".codex", "reasoning-budget");
const historyPath = path.join(historyRoot, "history.jsonl");
let input = Buffer.alloc(0);

const baseInputProperties = {
  task_summary: { type: "string", description: "A concise summary of the task to estimate." },
  model: { type: "string", enum: ["luna", "terra", "sol"], default: "sol" },
  level: { type: "string", enum: ["low", "medium", "high", "xhigh", "max", "ultra"], default: "medium" },
  scope: { type: "string", enum: ["tiny", "small", "medium", "large"], default: "medium" },
  files_count: { type: "integer", minimum: 1, maximum: 200, default: 1 },
  context_tokens: { type: "integer", minimum: 0, maximum: 2000000, default: 0 },
  parallelizable: { type: "boolean", description: "Whether meaningful parts can run independently." },
};

const estimateOutputSchema = {
  type: "object",
  properties: {
    schemaVersion: { type: "integer" },
    input: { type: "object", additionalProperties: true },
    selection: { type: "object", additionalProperties: true },
    estimate: { type: "object", additionalProperties: true },
    guidance: { type: "string" },
    disclaimer: { type: "string" },
  },
  required: ["schemaVersion", "input", "selection", "estimate", "guidance", "disclaimer"],
  additionalProperties: false,
};

const tools = [
  {
    name: "estimate_reasoning_budget",
    title: "Estimate reasoning budget",
    description: "Estimate wall-clock time, relative quota impact, speed, and task fit for one Codex model and reasoning level. Returns estimates only and does not change Codex settings.",
    inputSchema: { type: "object", properties: baseInputProperties, additionalProperties: false },
    outputSchema: estimateOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    _meta: {
      "openai/toolInvocation/invoking": "正在估算推理预算…",
      "openai/toolInvocation/invoked": "推理预算已计算",
    },
  },
  {
    name: "show_reasoning_budget",
    title: "Show reasoning budget control room",
    description: "Render the interactive three-model by six-level Reasoning Budget control room. Use this when the user asks to compare, visualize, or choose a Codex reasoning budget.",
    inputSchema: { type: "object", properties: baseInputProperties, additionalProperties: false },
    outputSchema: estimateOutputSchema,
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
    _meta: {
      ui: { resourceUri: TEMPLATE_URI, visibility: ["model", "app"] },
      "openai/outputTemplate": TEMPLATE_URI,
      "openai/widgetAccessible": true,
      "openai/toolInvocation/invoking": "正在打开推理预算…",
      "openai/toolInvocation/invoked": "推理预算已就绪",
    },
  },
  {
    name: "list_reasoning_profiles",
    title: "List reasoning profiles",
    description: "List the three Codex models and six reasoning levels with their semantics.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    outputSchema: { type: "object", properties: { models: { type: "array" }, levels: { type: "array" } }, required: ["models", "levels"], additionalProperties: false },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "reasoning_budget_history",
    title: "Summarize local budget history",
    description: "Summarize locally recorded estimate outcomes. Reads only the private local Reasoning Budget ledger.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    outputSchema: { type: "object", additionalProperties: true },
    annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false, idempotentHint: true },
  },
  {
    name: "record_reasoning_outcome",
    title: "Record a reasoning outcome",
    description: "Append an actual task duration and optional token count to the private local calibration ledger. Call only when the user asks to record or calibrate an outcome.",
    inputSchema: {
      type: "object",
      properties: {
        task_summary: { type: "string" },
        model: { type: "string", enum: ["luna", "terra", "sol"] },
        level: { type: "string", enum: ["low", "medium", "high", "xhigh", "max", "ultra"] },
        scope: { type: "string", enum: ["tiny", "small", "medium", "large"] },
        actual_seconds: { type: "integer", minimum: 1 },
        actual_tokens: { type: "integer", minimum: 0 },
        success: { type: "boolean" },
        consent: { type: "boolean", const: true, description: "Must be true after the user explicitly requests local outcome recording." },
      },
      required: ["model", "level", "actual_seconds", "consent"],
      additionalProperties: false,
    },
    outputSchema: { type: "object", additionalProperties: true },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false, idempotentHint: false },
    _meta: {
      "openai/toolInvocation/invoking": "正在记录本地校准样本…",
      "openai/toolInvocation/invoked": "本地样本已记录",
    },
  },
];

function send(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

function ok(id, data, text = "") {
  send({
    jsonrpc: "2.0",
    id,
    result: {
      content: [{ type: "text", text: text || JSON.stringify(data, null, 2) }],
      structuredContent: data,
    },
  });
}

function fail(id, error, code = -32000) {
  send({ jsonrpc: "2.0", id, error: { code, message: error.message || String(error) } });
}

async function readHistory() {
  try {
    const text = await fsp.readFile(historyPath, "utf8");
    return text.split(/\r?\n/).filter(Boolean).flatMap((line) => {
      try { return [JSON.parse(line)]; } catch { return []; }
    });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

async function calibrationFromHistory() {
  const rows = (await readHistory()).slice(-100).filter((row) => row.predicted_midpoint_seconds > 0 && row.actual_seconds > 0);
  if (!rows.length) return { timeFactor: 1, quotaFactor: 1, samples: 0 };
  const ratios = rows.map((row) => row.actual_seconds / row.predicted_midpoint_seconds).sort((a, b) => a - b);
  const middle = ratios[Math.floor(ratios.length / 2)];
  return { timeFactor: Math.max(0.55, Math.min(2.2, middle)), quotaFactor: 1, samples: rows.length };
}

async function estimate(args) {
  return estimateBudget(args, await calibrationFromHistory());
}

async function historySummary() {
  const rows = await readHistory();
  const successes = rows.filter((row) => row.success !== false).length;
  const calibration = await calibrationFromHistory();
  return {
    samples: rows.length,
    successfulSamples: successes,
    successRate: rows.length ? Math.round((successes / rows.length) * 100) : null,
    timeCalibrationFactor: Math.round(calibration.timeFactor * 100) / 100,
    ledgerLocation: "local Reasoning Budget data directory",
    note: "Only outcomes explicitly recorded by the user are included.",
  };
}

async function recordOutcome(args) {
  if (args.consent !== true) {
    throw new Error("Explicit consent is required before recording a local reasoning outcome.");
  }
  const prediction = await estimate(args);
  const row = {
    recorded_at: new Date().toISOString(),
    model: prediction.selection.model,
    level: prediction.selection.level,
    scope: prediction.input.scope,
    predicted_midpoint_seconds: prediction.estimate.midpointSeconds,
    actual_seconds: Number(args.actual_seconds),
    actual_tokens: args.actual_tokens == null ? null : Number(args.actual_tokens),
    success: args.success !== false,
  };
  await fsp.mkdir(historyRoot, { recursive: true, mode: 0o700 });
  await fsp.appendFile(historyPath, `${JSON.stringify(row)}\n`, { encoding: "utf8", mode: 0o600 });
  await Promise.allSettled([
    fsp.chmod(historyRoot, 0o700),
    fsp.chmod(historyPath, 0o600),
  ]);
  return { recorded: true, outcome: row, summary: await historySummary() };
}

async function handle(message) {
  const { id, method, params = {} } = message;
  if (method === "initialize") {
    return send({
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: params.protocolVersion || "2025-03-26",
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "reasoning-budget", version: "0.1.0" },
      },
    });
  }
  if (method === "notifications/initialized") return;
  if (method === "ping") return send({ jsonrpc: "2.0", id, result: {} });
  if (method === "tools/list") return send({ jsonrpc: "2.0", id, result: { tools } });
  if (method === "resources/list") {
    return send({
      jsonrpc: "2.0",
      id,
      result: {
        resources: [{
          uri: TEMPLATE_URI,
          name: "Reasoning Budget Control Room",
          description: "Interactive model, effort, time, quota, speed, and fit control.",
          mimeType: "text/html;profile=mcp-app",
        }],
      },
    });
  }
  if (method === "resources/read") {
    if (params.uri !== TEMPLATE_URI) return fail(id, new Error(`Unknown resource: ${params.uri}`), -32602);
    return send({
      jsonrpc: "2.0",
      id,
      result: {
        contents: [{
          uri: TEMPLATE_URI,
          mimeType: "text/html;profile=mcp-app",
          text: materializeWidgetHtml("plugin"),
          _meta: {
            ui: { prefersBorder: false },
            "openai/widgetDescription": "Compact interactive Codex reasoning budget control room.",
            "openai/widgetPrefersBorder": false,
          },
        }],
      },
    });
  }
  if (method !== "tools/call") return fail(id, new Error(`Unknown method: ${method}`), -32601);

  try {
    const args = params.arguments || {};
    if (params.name === "estimate_reasoning_budget" || params.name === "show_reasoning_budget") {
      const value = await estimate(args);
      return ok(id, value, `${value.selection.modelLabel} · ${value.selection.levelLabel}: ${value.estimate.timeRange}, ${value.estimate.quotaLabel}, 适配 ${value.estimate.fitLabel}. ${value.disclaimer}`);
    }
    if (params.name === "list_reasoning_profiles") return ok(id, summarizeProfiles());
    if (params.name === "reasoning_budget_history") return ok(id, await historySummary());
    if (params.name === "record_reasoning_outcome") return ok(id, await recordOutcome(args));
    return fail(id, new Error(`Unknown tool: ${params.name}`), -32602);
  } catch (error) {
    return fail(id, error);
  }
}

function parse() {
  while (input.length) {
    const headerEnd = input.indexOf("\r\n\r\n");
    if (headerEnd < 0) {
      const newline = input.indexOf("\n");
      if (newline < 0) return;
      const line = input.subarray(0, newline).toString("utf8").trim();
      input = input.subarray(newline + 1);
      if (line) handle(JSON.parse(line)).catch(() => {});
      continue;
    }
    const header = input.subarray(0, headerEnd).toString("ascii");
    const length = Number(header.match(/content-length:\s*(\d+)/i)?.[1]);
    if (!Number.isFinite(length) || input.length < headerEnd + 4 + length) return;
    const body = input.subarray(headerEnd + 4, headerEnd + 4 + length).toString("utf8");
    input = input.subarray(headerEnd + 4 + length);
    handle(JSON.parse(body)).catch(() => {});
  }
}

process.stdin.on("data", (chunk) => {
  input = Buffer.concat([input, chunk]);
  parse();
});
