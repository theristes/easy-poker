import { createRoomStore } from "./room-store.js";

export const createRoomHost = (name, onUpdate = () => {}) => {
  const store = createRoomStore();
  const session = { ...store.createRoom(name), isHost: true };
  const connections = new Set();
  let closed = false;
  const getView = (sessionToken) => store.getRoom(session.roomId, sessionToken);
  const send = (connection, message) => {
    if (connection.open) {
      try { connection.send(message); } catch { connection.close(); }
    }
  };
  const broadcast = () => {
    onUpdate(getView(session.sessionToken));
    connections.forEach((entry) => {
      if (entry.sessionToken) send(entry.connection, { kind: "snapshot", view: getView(entry.sessionToken) });
    });
  };
  const close = () => {
    if (closed) return;
    closed = true;
    connections.forEach(({ connection }) => {
      send(connection, { kind: "roomClosed" });
      setTimeout(() => connection.close(), 100);
    });
    connections.clear();
  };
  const command = (request) => {
    if (closed) throw new Error("This room has ended.");
    const result = store.command(session.roomId, session.sessionToken, request);
    if (request.action === "leave") close();
    else broadcast();
    return result;
  };
  const acceptConnection = (connection) => {
    if (closed || connections.size >= 20) { connection.close(); return; }
    const entry = { connection, sessionToken: null };
    connections.add(entry);
    const handshakeTimer = setTimeout(() => { if (!entry.sessionToken) connection.close(); }, 15000);
    const cleanup = () => { clearTimeout(handshakeTimer); connections.delete(entry); };
    connection.on("close", cleanup);
    connection.on("error", cleanup);
    connection.on("data", (message) => {
      let requestId;
      try {
        if (closed) throw new Error("This room has ended.");
        if (!message || typeof message !== "object" || JSON.stringify(message).length > 8192
          || message.kind !== "request" || !/^[a-f0-9]{32}$/.test(message.requestId)) {
          throw new Error("Invalid room message.");
        }
        requestId = message.requestId;
        let result;
        if (message.operation === "join" || message.operation === "resume") {
          if (entry.sessionToken) result = { ...getView(entry.sessionToken), sessionToken: entry.sessionToken };
          else if (message.operation === "join") result = store.joinRoom(session.roomId, message.name);
          else {
            if (message.sessionToken === session.sessionToken) throw new Error("The host session cannot be resumed by a guest.");
            result = { ...getView(message.sessionToken), sessionToken: message.sessionToken };
          }
          entry.sessionToken = result.sessionToken;
          clearTimeout(handshakeTimer);
          connections.forEach((other) => {
            if (other !== entry && other.sessionToken === entry.sessionToken) {
              send(other.connection, { kind: "sessionReplaced" });
              other.sessionToken = null;
              setTimeout(() => other.connection.close(), 100);
            }
          });
        } else if (message.operation === "command") {
          if (!entry.sessionToken) throw new Error("Join the room before sending actions.");
          if (!message.command || typeof message.command !== "object") throw new Error("Invalid room command.");
          result = store.command(session.roomId, entry.sessionToken, message.command);
          if (message.command.action === "leave") entry.sessionToken = null;
        } else throw new Error("Unknown room operation.");
        send(connection, { kind: "response", requestId, ok: true, result });
        broadcast();
      } catch (failure) {
        send(connection, { kind: "response", requestId, ok: false, error: failure.message });
        if (entry.sessionToken) send(connection, { kind: "snapshot", view: getView(entry.sessionToken) });
      }
    });
  };
  return { session, command, acceptConnection, close };
};