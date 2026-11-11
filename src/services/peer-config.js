export const getPeerOptions = (env = import.meta.env ?? {}) => {
  const options = { debug: 1 };
  if (env.VITE_PEER_HOST) {
    options.host = env.VITE_PEER_HOST;
    options.port = Number(env.VITE_PEER_PORT || 443);
    options.path = env.VITE_PEER_PATH || "/";
    if (!Number.isInteger(options.port) || options.port < 1 || options.port > 65535) throw new Error("VITE_PEER_PORT must be a valid port.");
    options.secure = env.VITE_PEER_SECURE !== "false";
  }
  if (env.VITE_ICE_SERVERS) {
    let iceServers;
    try { iceServers = JSON.parse(env.VITE_ICE_SERVERS); } catch { throw new Error("VITE_ICE_SERVERS must be a JSON array."); }
    if (!Array.isArray(iceServers) || !iceServers.length || iceServers.some((server) =>
      !server || !(typeof server.urls === "string" || Array.isArray(server.urls)))) {
      throw new Error("VITE_ICE_SERVERS must contain ICE server objects with urls.");
    }
    options.config = { iceServers };
  }
  return options;
};