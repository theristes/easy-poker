import { createRoomStore } from "./room-store.js";

export const createRoomApi = () => {
  const rooms = createRoomStore();
  return async (request, response) => {
    response.setHeader("Content-Type", "application/json");
    response.setHeader("Cache-Control", "no-store");
    const reply = (statusCode, body) => {
      response.statusCode = statusCode;
      response.end(JSON.stringify(body));
    };
    try {
      const path = new URL(request.url, "http://localhost").pathname;
      const match = /^\/api\/rooms\/([a-f0-9]{24})(?:\/(join|commands))?$/.exec(path);
      let body = {};
      if (request.method === "POST") {
        if (!request.headers["content-type"]?.startsWith("application/json")) {
          return reply(415, { message: "Send requests as application/json." });
        }
        let payload = "";
        for await (const chunk of request) {
          payload += chunk;
          if (Buffer.byteLength(payload) > 8192) return reply(413, { message: "Request is too large." });
        }
        try { body = JSON.parse(payload); } catch { return reply(400, { message: "Invalid JSON request." }); }
        if (!body || typeof body !== "object" || Array.isArray(body)) return reply(400, { message: "Invalid request body." });
      }
      if (path === "/api/rooms" && request.method === "POST") return reply(201, rooms.createRoom(body.name));
      if (!match) return reply(404, { message: "API route not found." });
      const [, roomId, operation] = match;
      const sessionToken = request.headers.authorization?.replace(/^Bearer /, "");
      if (operation === "join" && request.method === "POST") return reply(201, rooms.joinRoom(roomId, body.name));
      if (!operation && request.method === "GET") return reply(200, rooms.getRoom(roomId, sessionToken));
      if (operation === "commands" && request.method === "POST") return reply(200, rooms.command(roomId, sessionToken, body));
      return reply(405, { message: "Method not allowed." });
    } catch (error) {
      const message = error.message;
      const statusCode = /not found/.test(message) ? 404 : /session is invalid/.test(message) ? 401
        : /Only the host/.test(message) ? 403 : /table changed/.test(message) ? 409 : 400;
      reply(statusCode, { message });
    }
  };
};