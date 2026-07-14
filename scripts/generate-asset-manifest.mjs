#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(root, "assets", "provenance.json");
const checkOnly = process.argv.includes("--check");

const originalArt = {
  "artwork/originals/luna-low.png": "Full-resolution cold silver Luna body for Light",
  "artwork/originals/luna-medium.png": "Full-resolution ice-blue Luna body for Medium",
  "artwork/originals/terra-high.png": "Full-resolution cyan-blue Terra body for High",
  "artwork/originals/sol-xhigh.png": "Full-resolution orange-gold Sol body for XHigh and Max",
  "artwork/originals/sol-ultra.png": "Full-resolution black-hole Sol body for Ultra",
  "artwork/originals/trail-luna.png": "Full-resolution cold Luna energy trail",
  "artwork/originals/trail-terra.png": "Full-resolution cyan Terra energy trail",
  "artwork/originals/trail-sol.png": "Full-resolution orange-gold Sol energy trail",
};

const runtimeArt = Object.fromEntries(
  Object.entries(originalArt).map(([relativePath, purpose]) => [
    relativePath.replace("artwork/originals", "plugins/reasoning-budget/assets"),
    purpose.replace("Full-resolution", "Optimized runtime"),
  ]),
);

const captures = {
  "plugins/reasoning-budget/assets/screenshot-control-room.png": "Plugin catalog screenshot",
  "plugins/reasoning-budget/assets/screenshot-ultra.png": "Plugin catalog screenshot at Ultra",
  "media/plugin-medium.png": "Standalone plugin widget at Medium",
  "media/plugin-ultra.png": "Standalone plugin widget at Ultra",
  "media/plugin-mobile.png": "Responsive plugin widget at Ultra in a 390 × 844 viewport",
  "media/native-medium.png": "Sanitized native-adapter control at Medium",
  "media/native-ultra.png": "Sanitized native-adapter control at Ultra",
};

function pngDimensions(bytes) {
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") {
    throw new Error("Not a PNG file");
  }
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

async function describe(relativePath, purpose, kind) {
  const bytes = await fs.readFile(path.join(root, relativePath));
  const isCapture = kind === "capture";
  const isRuntime = kind === "runtime";
  return {
    path: relativePath,
    kind: isCapture ? "project screenshot" : isRuntime ? "optimized AI-assisted illustration" : "AI-assisted source illustration",
    purpose,
    generator: isCapture
      ? "Project UI capture"
      : isRuntime
        ? "sharp 0.34.5 derivative of artwork/originals (Lanczos3 resize, PNG compression level 9)"
        : "OpenAI image generation (exact model and version not recorded)",
    createdAt: "2026-07-13",
    inputType: isCapture
      ? "Rendered from project code; public copy contains no account or conversation data"
      : isRuntime
        ? `Derived from artwork/originals/${path.basename(relativePath)}`
        : "Project-directed generation; exact prompt/reference chain was not retained",
    humanEdits: isCapture
      ? "Sanitized crop where applicable"
      : isRuntime
        ? "Resized to 384px square (body) or 768×256px (trail); no semantic content change"
        : "No retained edit log; runtime composition and blending are implemented in project CSS",
    licenseClass: isCapture ? "project-screenshot-third-party-ui-excluded" : "original-art",
    sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
    dimensions: pngDimensions(bytes),
    bytes: bytes.length,
  };
}

const entries = [];
for (const [relativePath, purpose] of Object.entries(originalArt)) {
  entries.push(await describe(relativePath, purpose, "original"));
}
for (const [relativePath, purpose] of Object.entries(runtimeArt)) {
  entries.push(await describe(relativePath, purpose, "runtime"));
}
for (const [relativePath, purpose] of Object.entries(captures)) {
  entries.push(await describe(relativePath, purpose, "capture"));
}

const manifest = {
  schemaVersion: 1,
  assetSet: "0.1.0",
  note: "No image or video file from the cited X post is included in this repository.",
  assets: entries.sort((left, right) => left.path.localeCompare(right.path)),
};
const serialized = `${JSON.stringify(manifest, null, 2)}\n`;

if (checkOnly) {
  const current = await fs.readFile(outputPath, "utf8");
  if (current !== serialized) {
    throw new Error("assets/provenance.json is stale. Run npm run assets:manifest.");
  }
  process.stdout.write(`Asset provenance verified (${entries.length} files).\n`);
} else {
  await fs.mkdir(path.dirname(outputPath), { recursive: true });
  await fs.writeFile(outputPath, serialized, "utf8");
  process.stdout.write(`Wrote ${path.relative(root, outputPath)} (${entries.length} files).\n`);
}
