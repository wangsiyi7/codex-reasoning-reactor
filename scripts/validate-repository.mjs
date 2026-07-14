#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const pluginRoot = path.join(root, "plugins", "reasoning-budget");
const requiredDocs = [
  "README.md",
  "README.zh-CN.md",
  "LICENSE",
  "PRIVACY.md",
  "SECURITY.md",
  "ASSET_LICENSE.md",
  "docs/architecture.md",
  "docs/inspiration.md",
  "docs/budget-model.md",
  "docs/native-adapter.md",
  "docs/assets.md",
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function readJson(relativePath) {
  return JSON.parse(await fs.readFile(path.join(root, relativePath), "utf8"));
}

for (const relativePath of requiredDocs) {
  await fs.access(path.join(root, relativePath));
}

const manifest = await readJson("plugins/reasoning-budget/.codex-plugin/plugin.json");
assert(manifest.name === "reasoning-budget", "Unexpected plugin name");
assert(/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(manifest.version), "Plugin version is not semver");
assert(manifest.repository === "https://github.com/wangsiyi7/codex-reasoning-reactor", "Repository URL is stale");
assert(manifest.mcpServers === "./.mcp.json", "Plugin MCP declaration is missing");

const referencedAssets = [
  manifest.interface?.composerIcon,
  manifest.interface?.logo,
  manifest.interface?.logoDark,
  ...(manifest.interface?.screenshots || []),
].filter(Boolean);
for (const relativeAsset of referencedAssets) {
  const resolved = path.resolve(pluginRoot, relativeAsset);
  assert(resolved.startsWith(pluginRoot), `Plugin asset escapes archive: ${relativeAsset}`);
  await fs.access(resolved);
}

const marketplace = await readJson(".agents/plugins/marketplace.json");
assert(marketplace.name === "codex-reasoning-reactor", "Marketplace name is stale");
assert(marketplace.plugins?.[0]?.name === manifest.name, "Marketplace and plugin names differ");
assert(marketplace.plugins?.[0]?.source?.path === "./plugins/reasoning-budget", "Marketplace source path is stale");

const { MODELS, LEVELS } = await import(
  pathToFileURL(path.join(pluginRoot, "scripts", "budget-engine.mjs")).href
);
assert(MODELS.length === 3, "Expected three Reactor profiles");
assert(LEVELS.length === 6, "Expected six reasoning modes");
assert(MODELS.length * LEVELS.length === 18, "Expected 18 model/mode combinations");

const { materializeWidgetHtml } = await import(
  pathToFileURL(path.join(pluginRoot, "scripts", "widget-resource.mjs")).href
);
const html = materializeWidgetHtml("plugin");
assert(html.includes("data:image/png;base64"), "Widget did not embed generated assets");
assert(!/__ASSET_|__TRAIL_|__HOST_MODE__/.test(html), "Widget contains unresolved template tokens");
assert(Buffer.byteLength(html) < 3 * 1024 * 1024, "Materialized widget exceeds the 3 MiB release budget");

const adapterRoot = path.join(root, "native-adapter", "windows");
const { buildInjectionExpression } = await import(
  pathToFileURL(path.join(adapterRoot, "src", "energy-ui.mjs")).href
);
const { ASSET_FILENAMES } = await import(
  pathToFileURL(path.join(adapterRoot, "src", "energy-spec.mjs")).href
);
const assetUrls = {};
for (const filename of ASSET_FILENAMES) {
  const bytes = await fs.readFile(path.join(pluginRoot, "assets", filename));
  assetUrls[filename] = `data:image/png;base64,${bytes.toString("base64")}`;
  await fs.access(path.join(root, "artwork", "originals", filename));
}
const injection = buildInjectionExpression(assetUrls);
assert(Buffer.byteLength(injection) < 4 * 1024 * 1024, "Native injection exceeds the 4 MiB release budget");

async function collectTextFiles(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if ([".git", "dist", "node_modules"].includes(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectTextFiles(fullPath)));
    else if (/\.(?:md|json|mjs|ps1|yml|yaml|html|cff)$/i.test(entry.name)) files.push(fullPath);
  }
  return files;
}

const forbidden = [
  /C:\\Users\\\d+/i,
  /D:\\AI\\Hor/i,
  new RegExp("35" + "398"),
  new RegExp("\\[" + "TODO:", "i"),
];
for (const file of await collectTextFiles(root)) {
  const text = await fs.readFile(file, "utf8");
  for (const pattern of forbidden) {
    assert(!pattern.test(text), `Private or placeholder text ${pattern} found in ${path.relative(root, file)}`);
  }
}

process.stdout.write("Repository structure validated: 3 profiles × 6 modes, plugin paths, docs, and public-text hygiene.\n");
