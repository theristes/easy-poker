import assert from "node:assert/strict";
import test from "node:test";
import { createDeck, drawCard } from "../services/deck.js";

test("the deck contains 52 unique cards and cannot deal a card twice", () => {
  const deck = createDeck();
  const cards = Array.from({ length: 52 }, () => drawCard(deck));
  assert.equal(new Set(cards.map(({ suit, value }) => `${suit}:${value}`)).size, 52);
  assert.equal(deck.length, 0);
  assert.throws(() => drawCard(deck), /empty/);
});

test("drawing near the upper random boundary returns the last card", () => {
  const deck = createDeck();
  assert.deepEqual(drawCard(deck, () => 0.999999), { suit: "diamonds", value: "A" });
});