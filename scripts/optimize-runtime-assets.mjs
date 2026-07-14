#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const originalRoot = path.join(root, "artwork", "originals");
const runtimeRoot = path.join(root, "plugins", "reasoning-budget", "assets");
const sharpSpecifier = process.env.SHARP_MODULE_PATH;

if (!sharpSpecifier) {
  throw new Error("Set SHARP_MODULE_PATH to sharp/lib/index.js before running this maintainer-only script.");
}

const sharpModule = await import(pathToFileURL(path.resolve(sharpSpecifier)).href);
const sharp = sharpModule.default || sharpModule;
const bodies = ["luna-low.png", "luna-medium.png", "terra-high.png", "sol-xhigh.png", "sol-ultra.png"];
const trails = ["trail-luna.png", "trail-terra.png", "trail-sol.png"];

async function render(filename, width, height) {
  const input = path.join(originalRoot, filename);
  const output = path.join(runtimeRoot, filename);
  await fs.access(input);
  await sharp(input)
    .resize(width, height, { fit: "fill", kernel: sharp.kernel.lanczos3 })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(`${output}.next`);
  await fs.rename(`${output}.next`, output);
}

for (const filename of bodies) await render(filename, 384, 384);
for (const filename of trails) await render(filename, 768, 256);

process.stdout.write("Optimized five 384px bodies and three 768px trails for runtime. Source PNGs remain under artwork/originals.\n");
