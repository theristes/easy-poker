import assert from "node:assert/strict";
import test from "node:test";
import { randomUUID } from "node:crypto";
import { createRoomStore } from "../services/room-store.js";

const send = (store, session, action, extra = {}) => store.command(session.roomId, session.sessionToken, {
  action, actionId: randomUUID(), expectedVersion: store.getRoom(session.roomId, session.sessionToken).version, ...extra,
});

test("separate sessions share a room, but private cards and the deck never leak", () => {
  const store = createRoomStore();
  const alice = store.createRoom("Alice");
  const bob = store.joinRoom(alice.roomId, "Bob");
  send(store, alice, "newGame", { startingChips: 100 });
  const aliceView = store.getRoom(alice.roomId, alice.sessionToken);
  const bobView = store.getRoom(bob.roomId, bob.sessionToken);
  assert.equal(aliceView.players.length, 2);
  assert.equal(bobView.players.length, 2);
  assert.equal(aliceView.deck, undefined);
  assert.equal(bobView.sessionToken, undefined);
  assert.ok(aliceView.players[0].cards.every((card) => card?.suit));
  assert.deepEqual(aliceView.players[1].cards, [null, null]);
  assert.deepEqual(bobView.players[0].cards, [null, null]);
  assert.ok(bobView.players[1].cards.every((card) => card?.suit));
  send(store, alice, "call");
  assert.equal(store.getRoom(bob.roomId, bob.sessionToken).table.pot, 10);
  assert.equal(store.getRoom(bob.roomId, bob.sessionToken).players[1].isTurn, true);
});

test("room isolation, host authorization, and session ownership are enforced", () => {
  const store = createRoomStore();
  const alice = store.createRoom("Alice");
  const bob = store.joinRoom(alice.roomId, "Bob");
  const carol = store.createRoom("Carol");
  assert.throws(() => store.getRoom(carol.roomId, alice.sessionToken), /session/);
  assert.throws(() => store.getRoom(alice.roomId, "invalid"), /session/);
  assert.throws(() => send(store, bob, "newGame", { startingChips: 100 }), /host/);
  send(store, alice, "newGame", { startingChips: 100 });
  assert.throws(() => send(store, bob, "call", { playerId: alice.playerId }), /turn/);
  assert.equal(store.getRoom(carol.roomId, carol.sessionToken).table.gameStarted, false);
});

test("stale actions are rejected and repeated action IDs cannot spend twice", () => {
  const store = createRoomStore();
  const alice = store.createRoom("Alice");
  store.joinRoom(alice.roomId, "Bob");
  assert.throws(() => store.command(alice.roomId, alice.sessionToken, {
    action: "newGame", actionId: randomUUID(), expectedVersion: 1, startingChips: 100,
  }), /table changed/);
  send(store, alice, "newGame", { startingChips: 100 });
  const request = { action: "call", actionId: randomUUID(), expectedVersion: 3 };
  store.command(alice.roomId, alice.sessionToken, request);
  store.command(alice.roomId, alice.sessionToken, request);
  assert.equal(store.getRoom(alice.roomId, alice.sessionToken).table.pot, 10);
});

test("refresh can resume a seat and leaving transfers the host or removes an empty room", () => {
  const store = createRoomStore();
  const alice = store.createRoom("Alice");
  const bob = store.joinRoom(alice.roomId, "Bob");
  assert.equal(store.getRoom(bob.roomId, bob.sessionToken).playerId, bob.playerId);
  send(store, alice, "leave");
  assert.equal(store.getRoom(bob.roomId, bob.sessionToken).hostId, bob.playerId);
  assert.throws(() => store.getRoom(alice.roomId, alice.sessionToken), /session/);
  send(store, bob, "leave");
  assert.throws(() => store.getRoom(bob.roomId, bob.sessionToken), /not found/);
});