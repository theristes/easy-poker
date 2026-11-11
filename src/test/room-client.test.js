import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import test from "node:test";
import { RoomClient } from "../services/room-client.js";
import { randomId } from "../services/random-id.js";
import { getPeerOptions } from "../services/peer-config.js";

const createNetwork = () => {
  const peers = new Map();
  class Channel extends EventEmitter {
    open = false;
    send(message) {
      const copy = structuredClone(message);
      queueMicrotask(() => { if (this.remote.open) this.remote.emit("data", copy); });
    }
    close() {
      if (!this.open) return;
      this.open = false;
      this.emit("close");
      this.remote.close();
    }
  }
  class Peer extends EventEmitter {
    channels = new Set();
    constructor(id = randomId()) {
      super();
      this.id = id;
      peers.set(id, this);
      queueMicrotask(() => { this.open = true; this.emit("open", id); });
    }
    connect(roomId) {
      const local = new Channel();
      const remote = new Channel();
      local.remote = remote;
      remote.remote = local;
      this.channels.add(local);
      peers.get(roomId).channels.add(remote);
      queueMicrotask(() => {
        peers.get(roomId).emit("connection", remote);
        local.open = true;
        remote.open = true;
        local.emit("open");
        remote.emit("open");
      });
      return local;
    }
    destroy() {
      this.destroyed = true;
      this.open = false;
      peers.delete(this.id);
      this.channels.forEach((channel) => channel.close());
    }
  }
  return (id) => new Peer(id);
};

test("independent peer clients share game actions and only receive their private view", async () => {
  const factory = createNetwork();
  const host = new RoomClient(factory);
  const guest = new RoomClient(factory);
  try {
    const created = await host.createRoom("Alice");
    await guest.joinRoom(created.roomId, "Bob");
    await host.command({ action: "newGame", actionId: randomId(), expectedVersion: host.state.view.version, startingChips: 100 });
    assert.equal(guest.state.view.table.gameStarted, true);
    assert.deepEqual(guest.state.view.players[0].cards, [null, null]);
    assert.ok(guest.state.view.players[1].cards.every((card) => card?.suit));
    assert.equal(guest.state.view.deck, undefined);
    await assert.rejects(guest.command({ action: "dealCard", actionId: randomId(), expectedVersion: guest.state.view.version }), /host/);
    await host.command({ action: "call", actionId: randomId(), expectedVersion: host.state.view.version });
    await guest.command({ action: "call", actionId: randomId(), expectedVersion: guest.state.view.version });
    assert.equal(host.state.view.table.pot, 20);
    assert.equal(guest.state.view.table.pot, 20);
  } finally { guest.disconnect(); host.disconnect(); }
});

test("a guest can resume after refresh without duplicating a seat", async () => {
  const factory = createNetwork();
  const host = new RoomClient(factory);
  const guest = new RoomClient(factory);
  const refreshed = new RoomClient(factory);
  try {
    const created = await host.createRoom("Alice");
    const joined = await guest.joinRoom(created.roomId, "Bob");
    const credentials = { ...guest.session };
    guest.disconnect();
    await refreshed.resumeSession(credentials);
    assert.equal(refreshed.state.view.playerId, joined.playerId);
    assert.equal(refreshed.state.view.players.length, 2);
    assert.equal(refreshed.state.connection, "Connected");
    assert.equal(refreshed.state.view.sessionToken, undefined);
    await assert.rejects(new RoomClient(factory).resumeSession(created), /host tab ended/);
  } finally { refreshed.disconnect(); guest.disconnect(); host.disconnect(); }
});

test("an explicit host departure ends the room for guests", async () => {
  const factory = createNetwork();
  const host = new RoomClient(factory);
  const guest = new RoomClient(factory);
  try {
    const created = await host.createRoom("Alice");
    await guest.joinRoom(created.roomId, "Bob");
    await host.command({ action: "leave", actionId: randomId(), expectedVersion: host.state.view.version });
    assert.equal(guest.state.ended, true);
    assert.match(guest.state.error, /host ended/);
  } finally { guest.disconnect(); host.disconnect(); }
});

test("signaling and TURN configuration are explicit and validated", () => {
  assert.deepEqual(getPeerOptions({}), { debug: 1 });
  const options = getPeerOptions({ VITE_PEER_HOST: "localhost", VITE_PEER_PORT: "9000", VITE_PEER_SECURE: "false",
    VITE_ICE_SERVERS: '[{"urls":"turn:relay.example.test","username":"test","credential":"public-build-value"}]' });
  assert.equal(options.secure, false);
  assert.equal(options.port, 9000);
  assert.equal(options.config.iceServers[0].urls, "turn:relay.example.test");
  assert.throws(() => getPeerOptions({ VITE_ICE_SERVERS: "not-json" }), /JSON/);
  assert.throws(() => getPeerOptions({ VITE_ICE_SERVERS: "[]" }), /ICE server/);
  assert.equal(getPeerOptions({ VITE_PEER_HOST: "example.test", VITE_PEER_PORT: "", VITE_PEER_PATH: "" }).port, 443);
  assert.throws(() => getPeerOptions({ VITE_PEER_HOST: "example.test", VITE_PEER_PORT: "bad" }), /valid port/);
});

test("a five-player star keeps every guest hand isolated", async () => {
  const factory = createNetwork();
  const host = new RoomClient(factory);
  const guests = Array.from({ length: 4 }, () => new RoomClient(factory));
  try {
    const created = await host.createRoom("Host");
    for (const [index, guest] of guests.entries()) await guest.joinRoom(created.roomId, `Friend ${index + 1}`);
    await host.command({ action: "newGame", actionId: randomId(), expectedVersion: host.state.view.version, startingChips: 100 });
    for (const guest of guests) {
      assert.equal(guest.state.view.players.length, 5);
      for (const player of guest.state.view.players) {
        assert.ok(player.playerId === guest.state.view.playerId
          ? player.cards.every((card) => card?.suit) : player.cards.every((card) => card === null));
      }
    }
  } finally { guests.forEach((guest) => guest.disconnect()); host.disconnect(); }
});