import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const checkoutPluginRoot = path.resolve(
  currentDirectory,
  "..",
  "..",
  "..",
  "plugins",
  "reasoning-budget",
);
const installedPluginRoot = path.join(os.homedir(), "plugins", "reasoning-budget");
const candidates = [
  process.env.REASONING_BUDGET_PLUGIN_ROOT,
  checkoutPluginRoot,
  installedPluginRoot,
].filter(Boolean);
const pluginRoot = candidates.find((candidate) =>
  fs.existsSync(path.join(candidate, "scripts", "budget-engine.mjs")),
);

if (!pluginRoot) {
  throw new Error(
    `Reasoning Budget core was not found. Checked: ${candidates.join(", ")}. Install the plugin or set REASONING_BUDGET_PLUGIN_ROOT.`,
  );
}
const coreUrl = pathToFileURL(path.join(pluginRoot, "scripts", "budget-engine.mjs"));

let core;
try {
  core = await import(coreUrl.href);
} catch (error) {
  throw new Error(
    `Reasoning Budget plugin core is unavailable at ${coreUrl.pathname}. Install the plugin or set REASONING_BUDGET_PLUGIN_ROOT.`,
    { cause: error },
  );
}

export const CODEX_MODELS = core.MODELS;
export const ENERGY_LEVELS = core.LEVELS;
export const BUDGET_SCOPES = core.SCOPES;
export const estimateBudget = core.estimateBudget;

export const ASSET_FILENAMES = [
  ...new Set([
    ...CODEX_MODELS.flatMap((model) => [model.image, model.lowImage, model.trail]),
    ...ENERGY_LEVELS.map((level) => level.image).filter(Boolean),
  ]),
];

export const REASONING_BUDGET_PLUGIN_ROOT = pluginRoot;
