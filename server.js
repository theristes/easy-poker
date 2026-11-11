import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { createRoomApi } from "./src/services/room-api.js";

const root = path.dirname(fileURLToPath(import.meta.url));
const production = process.argv.includes("--production");
const host = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT ?? 5173);
const roomApi = createRoomApi();
let vite;
const contentTypes = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon",
};

const server = createServer(async (request, response) => {
  if (request.url.startsWith("/api/")) return roomApi(request, response);
  if (!production) return vite.middlewares(request, response);
  try {
    const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const dist = path.join(root, "dist");
    const filePath = path.resolve(dist, `.${pathname}`);
    if (filePath !== dist && !filePath.startsWith(`${dist}${path.sep}`)) {
      response.writeHead(404).end("Not found");
      return;
    }
    let target;
    try { if ((await stat(filePath)).isFile()) target = filePath; } catch {}
    if (!target && pathname !== "/" && path.extname(pathname)) {
      response.writeHead(404).end("Not found");
      return;
    }
    target ??= path.join(dist, "index.html");
    response.setHeader("Content-Type", contentTypes[path.extname(target)] ?? "application/octet-stream");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.end(await readFile(target));
  } catch {
    response.writeHead(500).end("Unable to serve the app. Run npm run build before production startup.");
  }
});

if (!production) {
  const { createServer: createViteServer } = await import("vite");
  vite = await createViteServer({ root, server: { middlewareMode: true, hmr: { server } }, appType: "spa" });
}
server.on("error", (error) => {
  console.error(error.code === "EADDRINUSE" ? `Port ${port} is already in use. Set PORT to another port.` : error.message);
  process.exit(1);
});
server.listen(port, host, () => console.log(`Easy Poker multiplayer: http://localhost:${server.address().port}`));