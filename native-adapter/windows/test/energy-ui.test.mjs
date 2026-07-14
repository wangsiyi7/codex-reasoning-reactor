import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { buildInjectionExpression } from "../src/energy-ui.mjs";
import {
  ASSET_FILENAMES,
  CODEX_MODELS,
  ENERGY_LEVELS,
  REASONING_BUDGET_PLUGIN_ROOT,
} from "../src/energy-spec.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("defines three Codex 5.6 models with six power stages each", () => {
  assert.deepEqual(
    CODEX_MODELS.map(({ key, value, label }) => ({ key, value, label })),
    [
      { key: "luna", value: "gpt-5.6-luna", label: "LUNA" },
      { key: "terra", value: "gpt-5.6-terra", label: "TERRA" },
      { key: "sol", value: "gpt-5.6-sol", label: "SOL" },
    ],
  );
  assert.deepEqual(
    ENERGY_LEVELS.map(({ key, counter, label, reasoningEffort }) => ({
      key,
      counter,
      label,
      reasoningEffort,
    })),
    [
      { key: "low", counter: "1/6", label: "LIGHT", reasoningEffort: "low" },
      { key: "medium", counter: "2/6", label: "MEDIUM", reasoningEffort: "medium" },
      { key: "high", counter: "3/6", label: "HIGH", reasoningEffort: "high" },
      { key: "xhigh", counter: "4/6", label: "XHIGH", reasoningEffort: "xhigh" },
      { key: "max", counter: "5/6", label: "MAX", reasoningEffort: "max" },
      { key: "ultra", counter: "6/6", label: "ULTRA", reasoningEffort: "ultra" },
    ],
  );
  assert.deepEqual(
    ENERGY_LEVELS.map((level) => level.index),
    [0, 1, 2, 3, 4, 5],
  );
});

test("ships every generated celestial body and trail texture", () => {
  for (const filename of ASSET_FILENAMES) {
    const assetPath = path.join(REASONING_BUDGET_PLUGIN_ROOT, "assets", filename);
    assert.equal(fs.existsSync(assetPath), true, `${filename} is missing`);
    const signature = fs.readFileSync(assetPath).subarray(0, 8).toString("hex");
    assert.equal(signature, "89504e470d0a1a0a", `${filename} is not a PNG`);
    const bytes = fs.readFileSync(assetPath);
    const width = bytes.readUInt32BE(16);
    const height = bytes.readUInt32BE(20);
    assert.ok(width <= 768 && height <= 384, `${filename} is not runtime-optimized`);
  }
});

test("injection uses native model, reasoning, and service-tier callbacks", () => {
  const assetUrls = Object.fromEntries(
    ASSET_FILENAMES.map((filename) => [filename, `data:image/png;base64,${filename}`]),
  );
  const expression = buildInjectionExpression(assetUrls);

  assert.match(expression, /data-model-picker-power-slider/);
  assert.match(expression, /data-reasoning-slider/);
  assert.match(expression, /gpt-5\.6-luna/);
  assert.match(expression, /gpt-5\.6-terra/);
  assert.match(expression, /gpt-5\.6-sol/);
  assert.match(expression, /onSelectPower/);
  assert.match(expression, /onSelectServiceTier/);
  assert.match(expression, /priority/);
  assert.match(expression, /role", "radiogroup/);
  assert.match(expression, /role", "radio/);
  assert.match(expression, /aria-checked/);
  assert.match(expression, /ArrowLeft/);
  assert.match(expression, /ArrowRight/);
  assert.match(expression, /prefers-reduced-motion/);
  assert.match(expression, /44px/);
  assert.match(expression, /data-budget-time/);
  assert.match(expression, /data-budget-quota/);
  assert.match(expression, /Local estimate; not OpenAI billing/);
});

test("native adapter loads the repository or installed plugin as its single budget source", () => {
  const spec = fs.readFileSync(path.join(projectRoot, "src", "energy-spec.mjs"), "utf8");
  const injector = fs.readFileSync(path.join(projectRoot, "src", "injector.mjs"), "utf8");
  assert.match(spec, /checkoutPluginRoot/);
  assert.match(spec, /plugins.*reasoning-budget/s);
  assert.match(spec, /budget-engine\.mjs/);
  assert.match(injector, /REASONING_BUDGET_PLUGIN_ROOT/);
});

test("launcher restarts the original profile safely and never patches app.asar", () => {
  const launcher = fs.readFileSync(
    path.join(projectRoot, "Start-Codex-Energy.ps1"),
    "utf8",
  );
  assert.match(launcher, /Stop-OriginalCodex/);
  assert.match(launcher, /--remote-debugging-port=/);
  assert.match(launcher, /--remote-debugging-address=127\.0\.0\.1/);
  assert.match(launcher, /original ChatGPT window/);
  assert.match(launcher, /ParallelDev/);
  assert.match(launcher, /ForceRestart/);
  assert.match(launcher, /\.codex-ui-dev-profile/);
  assert.doesNotMatch(launcher, /app\.asar.*(Set-Content|Copy-Item|Move-Item)/i);
});

test("stop script verifies a stale PID belongs to the Reactor injector", () => {
  const stopScript = fs.readFileSync(
    path.join(projectRoot, "Stop-Codex-Energy.ps1"),
    "utf8",
  );
  assert.match(stopScript, /Get-CimInstance Win32_Process/);
  assert.match(stopScript, /src\\injector\.mjs/);
  assert.match(stopScript, /Ignored stale PID/);
});

test("all native utilities use the same default CDP port", () => {
  for (const file of ["injector.mjs", "capture-native.mjs", "verify-native.mjs"]) {
    const source = fs.readFileSync(path.join(projectRoot, "src", file), "utf8");
    assert.match(source, /9224/, `${file} must default to port 9224`);
  }
});

test("injector waits for the Codex renderer after the debugging port opens", () => {
  const injector = fs.readFileSync(path.join(projectRoot, "src", "injector.mjs"), "utf8");
  assert.match(injector, /injectWhenReady/);
  assert.match(injector, /60_000/);
  assert.match(injector, /target is not available/);
});
