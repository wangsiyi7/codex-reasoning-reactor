import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { CdpClient, findCodexTarget } from "./cdp-client.mjs";

const portArgument = process.argv.find((argument) => argument.startsWith("--port="));
const outputArgument = process.argv.find((argument) => argument.startsWith("--output="));
const port = Number(portArgument?.split("=")[1] || 9224);
const output = path.resolve(outputArgument?.slice("--output=".length) || "qa/native-adapter.png");

async function evaluate(client, expression) {
  const response = await client.send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
  });
  if (response.exceptionDetails) {
    throw new Error(response.exceptionDetails.exception?.description || response.exceptionDetails.text);
  }
  return response.result?.value;
}

const target = await findCodexTarget(port);
if (!target?.webSocketDebuggerUrl) throw new Error(`Codex target unavailable on port ${port}`);
const client = await CdpClient.connect(target.webSocketDebuggerUrl);
await client.send("Runtime.enable");
await client.send("Page.enable");

let diagnostics = await evaluate(
  client,
  `(() => ({
    version: document.documentElement.getAttribute("data-codex-energy-installed"),
    sliders: document.querySelectorAll('[data-model-picker-power-slider]').length,
    scenes: document.querySelectorAll('.codex-energy-selector').length,
    trigger: [...document.querySelectorAll('button')].map((button) => button.innerText?.trim() || '').find((text) => /5\\.6 (?:Luna|Terra|Sol)/.test(text) && text.split('\\n').length >= 2) || null
  }))()`,
);

if (!diagnostics.scenes) {
  const point = await evaluate(
    client,
    `(() => {
      const button = [...document.querySelectorAll('button')].find((candidate) => {
        const text = candidate.innerText?.trim() || '';
        return /5\\.6 (?:Luna|Terra|Sol)/.test(text) && text.split('\\n').length >= 2;
      });
      if (!button) return null;
      const rect = button.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    })()`,
  );
  if (point) {
    await client.send("Input.dispatchMouseEvent", { type: "mousePressed", x: point.x, y: point.y, button: "left", clickCount: 1 });
    await client.send("Input.dispatchMouseEvent", { type: "mouseReleased", x: point.x, y: point.y, button: "left", clickCount: 1 });
    await new Promise((resolve) => setTimeout(resolve, 700));
    await evaluate(client, `globalThis.__codexEnergyScan?.()`);
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
}

diagnostics = await evaluate(
  client,
  `(() => {
    const scene = document.querySelector('.codex-energy-selector');
    const menu = scene?.closest('[role="menu"]');
    const rect = scene?.getBoundingClientRect();
    return {
      version: document.documentElement.getAttribute('data-codex-energy-installed'),
      sliders: document.querySelectorAll('[data-model-picker-power-slider]').length,
      scenes: document.querySelectorAll('.codex-energy-selector').length,
      level: scene?.dataset.level || null,
      model: scene?.dataset.modelKey || null,
      time: scene?.querySelector('[data-budget-time]')?.textContent || null,
      quota: scene?.querySelector('[data-budget-quota]')?.textContent || null,
      menuOpen: Boolean(menu),
      rect: rect ? { x: rect.x, y: rect.y, width: rect.width, height: rect.height } : null
    };
  })()`,
);

const screenshot = await client.send("Page.captureScreenshot", {
  format: "png",
  fromSurface: true,
  captureBeyondViewport: false,
});
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, Buffer.from(screenshot.data, "base64"));
client.close();
process.stdout.write(`${JSON.stringify({ output, diagnostics }, null, 2)}\n`);
