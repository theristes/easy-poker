import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import test from "node:test";
import { createRoomHost } from "../services/room-host.js";
import { randomId } from "../services/random-id.js";

class Connection extends EventEmitter {
  open = true;
  sent = [];
  send(message) { this.sent.push(structuredClone(message)); }
  close() { this.open = false; this.emit("close"); }
  request(operation, extra = {}) {
    this.emit("data", { kind: "request", requestId: randomId(), operation, ...extra });
    return this.sent.filter((message) => message.kind === "response").at(-1);
  }
}

test("host broadcasts only each connected guest's private hand", () => {
  let hostView;
  const host = createRoomHost("Alice", (view) => { hostView = view; });
  const bob = new Connection();
  const carol = new Connection();
  host.acceptConnection(bob);
  host.acceptConnection(carol);
  const bobSession = bob.request("join", { name: "Bob" }).result;
  carol.request("join", { name: "Carol" });
  host.command({ action: "newGame", actionId: randomId(), expectedVersion: hostView.version, startingChips: 100 });
  const bobView = bob.sent.filter((message) => message.kind === "snapshot").at(-1).view;
  const carolView = carol.sent.filter((message) => message.kind === "snapshot").at(-1).view;
  assert.ok(bobView.players[1].cards.every((card) => card?.suit));
  assert.deepEqual(bobView.players[0].cards, [null, null]);
  assert.deepEqual(bobView.players[2].cards, [null, null]);
  assert.deepEqual(carolView.players[1].cards, [null, null]);
  assert.equal(bobView.deck, undefined);
  assert.equal(bobView.sessionToken, undefined);
  const unauthorized = bob.request("command", { sessionToken: host.session.sessionToken,
    command: { action: "dealCard", actionId: randomId(), expectedVersion: bobView.version } });
  assert.equal(unauthorized.ok, false);
  assert.match(unauthorized.error, /host/);
  bob.close();
  const resumed = new Connection();
  host.acceptConnection(resumed);
  assert.equal(resumed.request("resume", { sessionToken: bobSession.sessionToken }).result.playerId, bobSession.playerId);
  resumed.close();
  carol.close();
  host.close();
});

test("a connection cannot duplicate a join, switch identity, or restore the host token", () => {
  const host = createRoomHost("Alice");
  const bob = new Connection();
  host.acceptConnection(bob);
  const joined = bob.request("join", { name: "Bob" }).result;
  const repeated = bob.request("join", { name: "Other name" }).result;
  assert.equal(repeated.players.length, 2);
  assert.equal(repeated.playerId, joined.playerId);
  const stranger = new Connection();
  host.acceptConnection(stranger);
  assert.equal(stranger.request("resume", { sessionToken: host.session.sessionToken }).ok, false);
  assert.equal(stranger.request("command", { command: { action: "call" } }).ok, false);
  bob.close();
  stranger.close();
  host.close();
});

test("ending the host room notifies guests instead of transferring game authority", () => {
  let view;
  const host = createRoomHost("Alice", (snapshot) => { view = snapshot; });
  const bob = new Connection();
  host.acceptConnection(bob);
  bob.request("join", { name: "Bob" });
  host.command({ action: "leave", actionId: randomId(), expectedVersion: view.version });
  assert.ok(bob.sent.some((message) => message.kind === "roomClosed"));
  assert.throws(() => host.command({}), /ended/);
  bob.close();
});