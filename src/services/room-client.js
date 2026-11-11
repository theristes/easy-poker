import { randomId } from "./random-id.js";
import { getPeerOptions } from "./peer-config.js";
import { createRoomHost } from "./room-host.js";

export const createActionId = () => randomId();

const defaultPeerFactory = async (roomId, options) => {
  const { default: Peer } = await import("peerjs");
  return roomId ? new Peer(roomId, options) : new Peer(options);
};

export class RoomClient {
  constructor(peerFactory = defaultPeerFactory) {
    this.peerFactory = peerFactory;
    this.listeners = new Set();
    this.pending = new Map();
    this.generation = 0;
    this.state = { view: null, connection: "Disconnected" };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    listener(this.state);
    return () => this.listeners.delete(listener);
  }

  publish(update) {
    this.state = { ...this.state, error: null, ended: false, ...update };
    this.listeners.forEach((listener) => listener(this.state));
  }

  setView(view) {
    if (!this.state.view || this.state.view.roomId !== view.roomId || view.version >= this.state.view.version) {
      this.publish({ view });
    }
  }

  disconnect() {
    this.generation++;
    clearTimeout(this.retryTimer);
    clearTimeout(this.signalTimer);
    this.session = null;
    const wasHost = Boolean(this.host);
    this.host?.close();
    this.host = null;
    this.channel?.close();
    this.channel = null;
    const peer = this.peer;
    if (wasHost && peer) setTimeout(() => peer.destroy(), 150);
    else peer?.destroy();
    this.peer = null;
    this.pending.forEach(({ reject, timer }) => { clearTimeout(timer); reject(new Error("Disconnected from the room.")); });
    this.pending.clear();
    this.publish({ view: null, connection: "Disconnected" });
  }

  endRoom(message) {
    this.disconnect();
    this.publish({ ended: true, error: message });
  }

  async openPeer(roomId) {
    const generation = this.generation;
    const peer = await this.peerFactory(roomId, getPeerOptions());
    if (generation !== this.generation) { peer.destroy(); throw new Error("Connection canceled."); }
    this.peer = peer;
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Unable to reach the signaling service. Check your connection.")), 15000);
      peer.on("open", () => { clearTimeout(timer); resolve(); });
      peer.on("connection", (connection) => this.host ? this.host.acceptConnection(connection) : connection.close());
      peer.on("error", (error) => {
        clearTimeout(timer);
        reject(new Error(`Peer connection failed: ${error.type ?? error.message}`));
        if (generation === this.generation && this.session && !this.session.isHost) this.scheduleReconnect();
      });
      peer.on("disconnected", () => {
        if (generation !== this.generation) return;
        clearTimeout(this.signalTimer);
        this.signalTimer = setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1500);
      });
      if (peer.open) { clearTimeout(timer); resolve(); }
    });
  }

  async openChannel() {
    if (!this.peer?.open) throw new Error("Waiting for the signaling connection.");
    const channel = this.peer.connect(this.session.roomId, { reliable: true, serialization: "json" });
    this.channel = channel;
    const generation = this.generation;
    channel.on("data", (message) => {
      if (generation !== this.generation || channel !== this.channel || !message) return;
      if (message.kind === "roomClosed") return this.endRoom("The host ended the room. Create or join a new room.");
      if (message.kind === "sessionReplaced") return this.endRoom("Your seat was resumed in another tab.");
      if (message.kind === "snapshot") return this.setView(message.view);
      if (message.kind === "response") {
        const request = this.pending.get(message.requestId);
        if (!request) return;
        clearTimeout(request.timer);
        this.pending.delete(message.requestId);
        if (message.ok) request.resolve(message.result);
        else request.reject(new Error(message.error));
      }
    });
    channel.on("close", () => {
      if (generation === this.generation && channel === this.channel && this.session) this.scheduleReconnect();
    });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { reject(new Error("Unable to connect to the host. Check the room ID, host tab, and TURN configuration.")); channel.close(); }, 12000);
      channel.on("open", () => { clearTimeout(timer); resolve(); });
      channel.on("error", () => { clearTimeout(timer); reject(new Error("The peer connection failed.")); });
      channel.on("close", () => { clearTimeout(timer); reject(new Error("The host connection closed.")); });
    });
  }

  request(operation, extra = {}) {
    if (!this.channel?.open) return Promise.reject(new Error("The host is disconnected. Wait for reconnection."));
    const requestId = randomId();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(requestId);
        reject(new Error("The host did not respond. Wait for an update before retrying."));
      }, 15000);
      this.pending.set(requestId, { resolve, reject, timer });
      try { this.channel.send({ kind: "request", requestId, operation, ...extra }); }
      catch (error) { clearTimeout(timer); this.pending.delete(requestId); reject(error); }
    });
  }

  scheduleReconnect() {
    if (!this.session || this.session.isHost || this.retryTimer) return;
    this.publish({ connection: "Reconnecting" });
    const generation = this.generation;
    this.retryTimer = setTimeout(async () => {
      this.retryTimer = null;
      if (generation !== this.generation) return;
      try {
        await this.openChannel();
        const { sessionToken, ...view } = await this.request("resume", { sessionToken: this.session.sessionToken });
        this.setView(view);
        this.publish({ connection: "Connected" });
      } catch (error) {
        if (generation !== this.generation) return;
        if (/session is invalid/.test(error.message)) this.endRoom(error.message);
        else this.scheduleReconnect();
      }
    }, 1500);
  }

  async createRoom(name) {
    this.disconnect();
    this.publish({ connection: "Connecting" });
    try {
      this.host = createRoomHost(name, (view) => this.setView(view));
      await this.openPeer(this.host.session.roomId);
      this.session = { roomId: this.host.session.roomId, sessionToken: this.host.session.sessionToken, isHost: true };
      const { sessionToken, isHost, ...view } = this.host.session;
      this.publish({ view, connection: "Connected" });
      return { ...view, ...this.session };
    } catch (error) { this.disconnect(); throw error; }
  }

  async joinRoom(roomId, name) {
    this.disconnect();
    if (!/^[a-f0-9]{24}$/.test(roomId)) throw new Error("Enter a valid 24-character room ID.");
    this.publish({ connection: "Connecting" });
    this.session = { roomId, isHost: false };
    try {
      await this.openPeer();
      await this.openChannel();
      const result = await this.request("join", { name });
      this.session.sessionToken = result.sessionToken;
      const { sessionToken, ...view } = result;
      this.publish({ view, connection: "Connected" });
      return { ...view, ...this.session };
    } catch (error) { this.disconnect(); throw error; }
  }

  async resumeSession(session) {
    if (this.session?.sessionToken === session.sessionToken && this.session?.roomId === session.roomId) return;
    this.disconnect();
    if (session.isHost) throw new Error("Refreshing the host tab ended the room. Create a new room.");
    this.session = session;
    this.publish({ connection: "Reconnecting" });
    try {
      await this.openPeer();
      await this.openChannel();
      const result = await this.request("resume", { sessionToken: session.sessionToken });
      const { sessionToken, ...view } = result;
      this.publish({ view, connection: "Connected" });
    } catch (error) {
      if (/session is invalid/.test(error.message)) { this.disconnect(); throw error; }
      this.scheduleReconnect();
    }
  }

  async command(command) {
    const result = this.host ? this.host.command(command) : await this.request("command", { command });
    if (command.action !== "leave") this.setView(result);
    return result;
  }
}

export const roomClient = new RoomClient();
if (typeof window !== "undefined") window.addEventListener("pagehide", () => roomClient.disconnect());

export const loadSession = () => {
  try {
    const session = JSON.parse(sessionStorage.getItem("easyPokerPeerSession"));
    return session?.roomId && session?.sessionToken ? session : null;
  } catch { return null; }
};

export const saveSession = (session) => {
  try {
    if (session) sessionStorage.setItem("easyPokerPeerSession", JSON.stringify(session));
    else sessionStorage.removeItem("easyPokerPeerSession");
    return true;
  } catch { return false; }
};