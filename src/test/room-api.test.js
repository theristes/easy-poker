import assert from "node:assert/strict";
import test from "node:test";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { createRoomApi } from "../services/room-api.js";

test("independent HTTP clients create, join, synchronize, and resume a private game", async () => {
  const server = createServer(createRoomApi());
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `http://127.0.0.1:${server.address().port}/api/rooms`;
  const post = (url, body, sessionToken) => fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json", ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}) },
    body: JSON.stringify(body),
  });
  const get = (session) => fetch(`${base}/${session.roomId}`, { headers: { Authorization: `Bearer ${session.sessionToken}` } });
  try {
    const createResponse = await post(base, { name: "Alice" });
    assert.equal(createResponse.status, 201);
    const alice = await createResponse.json();
    const bob = await (await post(`${base}/${alice.roomId}/join`, { name: "Bob" })).json();
    const before = await (await get(alice)).json();
    const commandUrl = `${base}/${alice.roomId}/commands`;
    const start = await post(commandUrl, {
      action: "newGame", actionId: randomUUID(), expectedVersion: before.version, startingChips: 100,
    }, alice.sessionToken);
    assert.equal(start.status, 200);
    const bobView = await (await get(bob)).json();
    assert.equal(bobView.table.gameStarted, true);
    assert.deepEqual(bobView.players[0].cards, [null, null]);
    assert.ok(bobView.players[1].cards.every((card) => card?.suit));
    assert.equal(bobView.deck, undefined);
    const forbidden = await post(commandUrl, {
      action: "dealCard", actionId: randomUUID(), expectedVersion: bobView.version,
    }, bob.sessionToken);
    assert.equal(forbidden.status, 403);
    assert.equal((await fetch(`${base}/${alice.roomId}`)).status, 401);
    assert.equal((await post(commandUrl, null, alice.sessionToken)).status, 400);
    assert.equal((await (await get(bob)).json()).playerId, bob.playerId);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});