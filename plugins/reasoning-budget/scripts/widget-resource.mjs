import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const TEMPLATE_URI = "ui://reasoning-budget/control-room.html";
export const pluginRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function assetDataUrl(filename) {
  const bytes = fs.readFileSync(path.join(pluginRoot, "assets", filename));
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

export function materializeWidgetHtml(host = "plugin") {
  let html = fs.readFileSync(path.join(pluginRoot, "assets", "reasoning-budget.html"), "utf8");
  const replacements = {
    __HOST_MODE__: host,
    __ASSET_LUNA__: assetDataUrl("luna-medium.png"),
    __ASSET_TERRA__: assetDataUrl("terra-high.png"),
    __ASSET_SOL__: assetDataUrl("sol-xhigh.png"),
    __ASSET_ULTRA__: assetDataUrl("sol-ultra.png"),
    __TRAIL_LUNA__: assetDataUrl("trail-luna.png"),
    __TRAIL_TERRA__: assetDataUrl("trail-terra.png"),
    __TRAIL_SOL__: assetDataUrl("trail-sol.png"),
  };
  for (const [token, value] of Object.entries(replacements)) html = html.replaceAll(token, value);
  return html;
}
