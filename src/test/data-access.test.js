import assert from "node:assert/strict";
import test from "node:test";
import { createDataStore } from "../services/data-access.js";

const createGame = (chips = 100) => {
  const store = createDataStore();
  const firstId = store.addPlayer("Alice");
  const secondId = store.addPlayer("Bob");
  store.startHand(chips);
  return { store, firstId, secondId };
};

test("an empty table initializes safely and validates player names and capacity", () => {
  const store = createDataStore();
  assert.deepEqual(store.getState().players, []);
  assert.throws(() => store.addPlayer(" "), /name/);
  assert.throws(() => store.addPlayer("x".repeat(41)), /name/);
  for (let index = 0; index < 10; index++) store.addPlayer(`Player ${index}`);
  assert.throws(() => store.addPlayer("Extra"), /full/);
  store.startHand(100);
  const cards = store.getState().players.flatMap((player) => player.cards);
  assert.equal(new Set(cards.map((card) => `${card.value}:${card.suit}`)).size, 20);
});

test("starting a game validates players and whole-number chip amounts", () => {
  const store = createDataStore();
  store.addPlayer("Alice");
  assert.throws(() => store.startHand(100), /two players/);
  store.addPlayer("Bob");
  for (const amount of ["bad", -10, 0, 9, 1.5, 1000001, Infinity]) {
    assert.throws(() => store.startHand(amount), /Starting chips/);
  }
});

test("subscribers receive snapshots and can unsubscribe without leaking updates", () => {
  const store = createDataStore();
  let updates = 0;
  const unsubscribe = store.subscribe((state) => { updates++; state.players.push({ name: "Not stored" }); });
  assert.equal(store.getState().players.length, 0);
  store.addPlayer("Alice");
  assert.equal(updates, 2);
  unsubscribe();
  store.addPlayer("Bob");
  assert.equal(updates, 2);
});

test("out-of-turn, invalid and unaffordable actions leave state unchanged", () => {
  const { store, firstId, secondId } = createGame();
  const before = store.getState();
  assert.throws(() => store.act(secondId, "call"), /turn/);
  assert.throws(() => store.act(firstId, "check"), /outstanding/);
  assert.throws(() => store.act(firstId, "unknown"), /Unknown/);
  for (const amount of [-1, 0, "bad", 0.5]) assert.throws(() => store.act(firstId, "raise", amount), /positive/);
  assert.throws(() => store.act(firstId, "raise", 100), /Not enough/);
  assert.deepEqual(store.getState(), before);
});

test("a call transfers chips and passes the turn; a fold awards the pot once", () => {
  const { store, firstId, secondId } = createGame();
  store.act(firstId, "call");
  assert.equal(store.getState().table.pot, 10);
  assert.equal(store.getState().players[1].isTurn, true);
  store.act(secondId, "call");
  store.act(firstId, "fold");
  const state = store.getState();
  assert.equal(state.players[1].chips, 110);
  assert.equal(state.table.pot, 0);
  assert.equal(state.table.gameStarted, false);
  assert.throws(() => store.act(firstId, "fold"), /turn/);
  assert.equal(state.players.reduce((sum, player) => sum + player.chips, 0), 200);
});

test("folding advances from the folding player's seat rather than resetting to seat one", () => {
  const store = createDataStore();
  const firstId = store.addPlayer("Alice");
  const secondId = store.addPlayer("Bob");
  const thirdId = store.addPlayer("Carol");
  store.startHand(100);
  store.act(firstId, "call");
  store.act(secondId, "fold");
  assert.equal(store.getState().players.find((player) => player.isTurn).playerId, thirdId);
});

test("a hand cannot be restarted, joined or left while active", () => {
  const { store, firstId } = createGame();
  assert.throws(() => store.addPlayer("Carol"), /Wait/);
  assert.throws(() => store.removePlayer(firstId), /Finish/);
  assert.throws(() => store.startHand(100), /Finish/);
});

test("raises require matching bets before dealing or showdown", () => {
  const { store, firstId, secondId } = createGame();
  assert.throws(() => store.dealCommunityCard(), /match/);
  store.act(firstId, "raise", 10);
  store.act(secondId, "call");
  for (let index = 0; index < 5; index++) store.dealCommunityCard();
  assert.throws(() => store.dealCommunityCard(), /five cards/);
  store.act(firstId, "raise", 10);
  assert.throws(() => store.showdown(), /match/);
  store.act(secondId, "call");
  store.showdown();
  const state = store.getState();
  assert.equal(state.table.pot, 0);
  assert.equal(state.players.reduce((sum, player) => sum + player.chips, 0), 200);
  assert.ok(state.table.winners.length >= 1);
  assert.throws(() => store.showdown(), /five community/);
});

test("revealing cards is explicit and removing the final player resets the table", () => {
  const { store, firstId, secondId } = createGame();
  assert.equal(store.getState().players[0].showCards, false);
  store.revealCards(firstId);
  assert.equal(store.getState().players[0].showCards, true);
  store.act(firstId, "fold");
  store.removePlayer(firstId);
  store.removePlayer(secondId);
  assert.deepEqual(store.getState().table.cards, []);
  assert.equal(store.getState().players.length, 0);
  assert.throws(() => store.dealCommunityCard(), /Start/);
});

test("a new hand preserves balances while a new game resets them", () => {
  const { store, firstId, secondId } = createGame();
  store.act(firstId, "call");
  store.act(secondId, "call");
  store.act(firstId, "fold");
  store.startHand();
  assert.deepEqual(store.getState().players.map((player) => player.chips), [90, 110]);
  store.act(firstId, "fold");
  store.startHand(500);
  assert.deepEqual(store.getState().players.map((player) => player.chips), [500, 500]);
});

test("all-in calls never leave a turn assigned to a player without chips", () => {
  const { store, firstId, secondId } = createGame(10);
  store.act(firstId, "call");
  store.act(secondId, "call");
  assert.equal(store.getState().players.some((player) => player.isTurn), false);
  for (let index = 0; index < 5; index++) store.dealCommunityCard();
  store.showdown();
  assert.equal(store.getState().players.reduce((sum, player) => sum + player.chips, 0), 20);
});