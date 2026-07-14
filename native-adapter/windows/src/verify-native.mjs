import process from "node:process";

import { CdpClient, findCodexTarget } from "./cdp-client.mjs";

const portArgument = process.argv.find((argument) => argument.startsWith("--port="));
const port = Number(portArgument?.split("=")[1] || 9224);
const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const expectedModels = ["luna", "terra", "sol"];
const expectedLevels = ["low", "medium", "high", "xhigh", "max", "ultra"];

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

async function sceneState(client) {
  return evaluate(
    client,
    `(() => {
      const scene = document.querySelector('.codex-energy-selector');
      const trigger = [...document.querySelectorAll('button')].find((button) => {
        const text = button.innerText?.trim() || '';
        return /5\\.6 (?:Luna|Terra|Sol)/.test(text) && text.split('\\n').length >= 2;
      });
      return {
        model: scene?.dataset.modelKey || null,
        level: scene?.dataset.levelKey || null,
        time: scene?.querySelector('[data-budget-time]')?.textContent || null,
        quota: scene?.querySelector('[data-budget-quota]')?.textContent || null,
        trigger: trigger?.innerText?.trim() || null
      };
    })()`,
  );
}

const target = await findCodexTarget(port);
if (!target?.webSocketDebuggerUrl) throw new Error(`Codex target unavailable on port ${port}`);
const client = await CdpClient.connect(target.webSocketDebuggerUrl);
await client.send("Runtime.enable");

const results = [];
for (let modelIndex = 0; modelIndex < 3; modelIndex += 1) {
  const modelClicked = await evaluate(
    client,
    `(() => {
      const button = document.querySelector('[data-model-index="${modelIndex}"]');
      button?.click();
      return Boolean(button);
    })()`,
  );
  if (!modelClicked) throw new Error(`Model ${modelIndex} is not available`);
  await delay(900);
  for (let levelIndex = 0; levelIndex < 6; levelIndex += 1) {
    const levelClicked = await evaluate(
      client,
      `(() => {
        const button = document.querySelector('[data-energy-index="${levelIndex}"]');
        button?.click();
        return Boolean(button);
      })()`,
    );
    if (!levelClicked) throw new Error(`Energy level ${levelIndex} is not available`);
    await delay(levelIndex === 5 ? 1_150 : 760);
    results.push({ modelIndex, levelIndex, ...(await sceneState(client)) });
  }
}

// Leave the most expressive state visible for the user.
await evaluate(client, `document.querySelector('[data-model-index="2"]')?.click()`);
await delay(850);
await evaluate(client, `document.querySelector('[data-energy-index="5"]')?.click()`);
await delay(1_150);
const final = await sceneState(client);
client.close();

process.stdout.write(`${JSON.stringify({
  combinations: results.length,
  passed:
    results.length === 18 &&
    results.every(
      (row) =>
        row.model === expectedModels[row.modelIndex] &&
        row.level === expectedLevels[row.levelIndex] &&
        row.time &&
        row.quota,
    ),
  results,
  final,
}, null, 2)}\n`);
