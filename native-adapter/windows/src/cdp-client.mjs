export async function listTargets(port, timeoutMs = 8_000) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`, {
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`CDP target discovery failed: HTTP ${response.status}`);
  }
  return response.json();
}

export async function findCodexTarget(port) {
  const targets = await listTargets(port);
  return (
    targets.find(
      (target) =>
        target.type === "page" && target.url === "app://-/index.html",
    ) ||
    targets.find(
      (target) =>
        target.type === "page" &&
        target.url.startsWith("app://-/index.html") &&
        !target.url.includes("avatar-overlay"),
    )
  );
}

export class CdpClient {
  #socket;
  #nextId = 0;
  #pending = new Map();
  #listeners = new Map();

  static async connect(webSocketDebuggerUrl, timeoutMs = 8_000) {
    const socket = new WebSocket(webSocketDebuggerUrl);
    await Promise.race([
      new Promise((resolve, reject) => {
        socket.addEventListener("open", resolve, { once: true });
        socket.addEventListener(
          "error",
          () => reject(new Error("CDP WebSocket connection failed")),
          { once: true },
        );
      }),
      new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("CDP WebSocket connection timed out")),
          timeoutMs,
        ),
      ),
    ]);
    return new CdpClient(socket);
  }

  constructor(socket) {
    this.#socket = socket;
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id != null) {
        const pending = this.#pending.get(message.id);
        if (!pending) return;
        this.#pending.delete(message.id);
        if (message.error) {
          pending.reject(
            new Error(
              `${pending.method} failed: ${message.error.message || "unknown error"}`,
            ),
          );
        } else {
          pending.resolve(message.result);
        }
        return;
      }

      const listeners = this.#listeners.get(message.method);
      listeners?.forEach((listener) => listener(message.params));
    });

    socket.addEventListener("close", () => {
      for (const pending of this.#pending.values()) {
        pending.reject(new Error("CDP connection closed"));
      }
      this.#pending.clear();
    });
  }

  get isOpen() {
    return this.#socket.readyState === WebSocket.OPEN;
  }

  on(method, listener) {
    const listeners = this.#listeners.get(method) || new Set();
    listeners.add(listener);
    this.#listeners.set(method, listeners);
    return () => listeners.delete(listener);
  }

  send(method, params = {}, timeoutMs = 10_000) {
    if (!this.isOpen) {
      return Promise.reject(new Error("CDP connection is not open"));
    }
    const id = ++this.#nextId;
    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.#pending.delete(id);
        reject(new Error(`${method} timed out`));
      }, timeoutMs);
      this.#pending.set(id, {
        method,
        resolve: (value) => {
          clearTimeout(timeout);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timeout);
          reject(error);
        },
      });
      this.#socket.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.#socket.close();
  }
}
