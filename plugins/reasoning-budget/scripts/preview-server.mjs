#!/usr/bin/env node
import http from "node:http";

import { materializeWidgetHtml } from "./widget-resource.mjs";

const port = Number(process.env.REASONING_BUDGET_PREVIEW_PORT || 43191);
const server = http.createServer((request, response) => {
  if (request.url === "/" || request.url === "/index.html") {
    response.writeHead(200, {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
    });
    response.end(materializeWidgetHtml("plugin"));
    return;
  }
  if (request.url === "/health") {
    response.writeHead(200, { "content-type": "application/json" });
    response.end(JSON.stringify({ ok: true, plugin: "reasoning-budget" }));
    return;
  }
  response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
  response.end("Not found");
});

server.listen(port, "127.0.0.1", () => {
  process.stdout.write(`Reasoning Budget preview: http://127.0.0.1:${port}\n`);
});
