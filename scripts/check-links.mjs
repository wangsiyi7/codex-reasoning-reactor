#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function markdownFiles(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    if ([".git", "dist", "node_modules"].includes(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await markdownFiles(fullPath)));
    else if (entry.name.endsWith(".md")) files.push(fullPath);
  }
  return files;
}

const failures = [];
let checked = 0;
for (const file of await markdownFiles(root)) {
  const source = await fs.readFile(file, "utf8");
  for (const match of source.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
    const raw = match[1].trim().replace(/^<|>$/g, "");
    if (!raw || /^(?:https?:|mailto:|codex:|#)/i.test(raw)) continue;
    const pathPart = decodeURIComponent(raw.split("#")[0]);
    if (!pathPart) continue;
    checked += 1;
    try {
      await fs.access(path.resolve(path.dirname(file), pathPart));
    } catch {
      failures.push(`${path.relative(root, file)} -> ${raw}`);
    }
  }
}

if (failures.length) {
  throw new Error(`Broken local Markdown links:\n${failures.join("\n")}`);
}
process.stdout.write(`Markdown link audit passed (${checked} local targets).\n`);
