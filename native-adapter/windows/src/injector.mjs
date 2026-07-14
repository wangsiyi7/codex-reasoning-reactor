import fs from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { CdpClient, findCodexTarget } from "./cdp-client.mjs";
import { buildInjectionExpression } from "./energy-ui.mjs";
import {
  ASSET_FILENAMES,
  REASONING_BUDGET_PLUGIN_ROOT,
} from "./energy-spec.mjs";

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDirectory, "..");
const argumentsSet = new Set(process.argv.slice(2));
const watchMode = argumentsSet.has("--watch");
const openSelector = argumentsSet.has("--open-selector");
const portArgument = process.argv.find((argument) => argument.startsWith("--port="));
const port = Number(portArgument?.split("=")[1] || process.env.CODEX_ENERGY_CDP_PORT || 9224);

function log(message, details) {
  const suffix = details == null ? "" : ` ${JSON.stringify(details)}`;
  process.stdout.write(`[${new Date().toISOString()}] ${message}${suffix}\n`);
}

async function loadAssetUrls() {
  const entries = await Promise.all(
    ASSET_FILENAMES.map(async (filename) => {
      const pluginAsset = path.join(REASONING_BUDGET_PLUGIN_ROOT, "assets", filename);
      const localAsset = path.join(projectRoot, "assets", filename);
      let data;
      try {
        data = await fs.readFile(pluginAsset);
      } catch (error) {
        if (error.code !== "ENOENT") throw error;
        data = await fs.readFile(localAsset);
      }
      return [filename, `data:image/png;base64,${data.toString("base64")}`];
    }),
  );
  return Object.fromEntries(entries);
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
  });
  if (result.exceptionDetails) {
    throw new Error(
      result.exceptionDetails.exception?.description ||
        result.exceptionDetails.text ||
        "Runtime evaluation failed",
    );
  }
  return result.result?.value;
}

async function openReasoningSelector(client) {
  const point = await evaluate(
    client,
    `(() => {
      const button = [...document.querySelectorAll("button")].find((candidate) => {
        const text = candidate.innerText?.trim() || "";
        return /5\\.6 (?:Luna|Terra|Sol)/.test(text) && text.split("\\n").length >= 2;
      });
      if (!button || button.getAttribute("data-state") === "open") return null;
      const rect = button.getBoundingClientRect();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    })()`,
  );
  if (point) {
    await client.send("Input.dispatchMouseEvent", {
      type: "mousePressed",
      x: point.x,
      y: point.y,
      button: "left",
      clickCount: 1,
    });
    await client.send("Input.dispatchMouseEvent", {
      type: "mouseReleased",
      x: point.x,
      y: point.y,
      button: "left",
      clickCount: 1,
    });
  }

  await new Promise((resolve) => setTimeout(resolve, 320));
  await evaluate(
    client,
    `(() => {
      const shell = document.querySelector("[data-codex-energy-shell]");
      const sliderRoot = document.querySelector("[data-model-picker-power-slider]");
      if (shell?.hasAttribute("data-codex-energy-display")) {
        shell.dataset.codexEnergyDisplay = "energy";
        return true;
      }
      if (shell?.dataset.view !== "advanced" || !sliderRoot) return false;
      const fiberKey = Object.keys(sliderRoot).find((key) => key.startsWith("__reactFiber"));
      let fiber = fiberKey ? sliderRoot[fiberKey] : null;
      while (fiber) {
        if (typeof fiber.memoizedProps?.onToggleMenuView === "function") {
          fiber.memoizedProps.onToggleMenuView();
          return true;
        }
        fiber = fiber.return;
      }
      return false;
    })()`,
  );
  return point != null;
}

async function injectOnce(assetUrls, shouldOpenSelector) {
  const target = await findCodexTarget(port);
  if (!target?.webSocketDebuggerUrl) {
    throw new Error(`Codex page target is not available on port ${port}`);
  }

  const client = await CdpClient.connect(target.webSocketDebuggerUrl);
  await client.send("Runtime.enable");
  await client.send("Page.enable");
  const result = await evaluate(client, buildInjectionExpression(assetUrls));
  if (shouldOpenSelector) {
    await openReasoningSelector(client);
  }
  return { client, result, targetId: target.id };
}

async function injectWhenReady(assetUrls, shouldOpenSelector, timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;
  while (Date.now() < deadline) {
    try {
      return await injectOnce(assetUrls, shouldOpenSelector);
    } catch (error) {
      lastError = error;
      if (!/target is not available|fetch failed|ECONNREFUSED/i.test(error.message)) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  throw new Error(
    `Codex renderer did not become ready on port ${port} within ${Math.round(timeoutMs / 1_000)} seconds. Last error: ${lastError?.message || "unknown"}`,
  );
}

async function run() {
  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Invalid CDP port: ${port}`);
  }

  const assetUrls = await loadAssetUrls();
  let session = await injectWhenReady(assetUrls, openSelector);
  log("Codex reasoning energy selector installed", {
    port,
    targetId: session.targetId,
    ...session.result,
  });

  if (!watchMode) {
    session.client.close();
    return;
  }

  let reinjectNeeded = false;
  session.client.on("Runtime.executionContextsCleared", () => {
    reinjectNeeded = true;
  });

  process.on("SIGINT", () => {
    session.client.close();
    process.exit(0);
  });

  while (true) {
    await new Promise((resolve) => setTimeout(resolve, 1_500));
    try {
      if (!session.client.isOpen || reinjectNeeded) {
        session.client.close();
        session = await injectWhenReady(assetUrls, false);
        reinjectNeeded = false;
        session.client.on("Runtime.executionContextsCleared", () => {
          reinjectNeeded = true;
        });
        log("Codex energy selector reinstalled after navigation", {
          targetId: session.targetId,
        });
        continue;
      }

      const installed = await evaluate(
        session.client,
        `document.documentElement.hasAttribute("data-codex-energy-installed")`,
      );
      if (!installed) reinjectNeeded = true;
    } catch (error) {
      log("Waiting to reconnect to Codex", { error: error.message });
      reinjectNeeded = true;
    }
  }
}

run().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exitCode = 1;
});
