import assert from "node:assert/strict";
import test from "node:test";
import { findWinners, solveHand } from "../services/poker-check.js";

const suits = { s: "spades", c: "clubs", h: "hearts", d: "diamonds" };
const cards = (text) => text.split(" ").map((code) => ({
  value: code[0] === "T" ? "10" : code[0], suit: suits[code[1]],
}));

test("all standard hand categories are recognized", () => {
  const examples = [
    ["As Ks Qs Js Ts 2h 3d", "Straight Flush"],
    ["9h 8h 7h 6h 5h As Kd", "Straight Flush"],
    ["As Ac Ah Ad 2s 3h 4d", "Four of a Kind"],
    ["As Ac Ah Kd Ks 3h 4d", "Full House"],
    ["As Js 8s 6s 2s 3h 4d", "Flush"],
    ["As Kc Qh Jd Ts 3h 4d", "Straight"],
    ["As Ac Ah 8d 2s 3h 4d", "Three of a Kind"],
    ["As Ac Kh Kd 2s 3h 4d", "Two Pair"],
    ["As Ac 9h Kd 2s 3h 4d", "Pair"],
    ["As Jc 9h 7d 2s 3h 4d", "High Card"],
  ];
  for (const [hand, category] of examples) assert.equal(solveHand(cards(hand)).name, category);
});

test("a wheel straight loses to a six-high straight despite an unrelated ace", () => {
  const board = cards("2s 3d 4h 5c Kd");
  const players = [
    { playerId: "wheel", cards: cards("As Qh") },
    { playerId: "sixHigh", cards: cards("6s Ah") },
  ];
  assert.deepEqual(findWinners(players, board).map((player) => player.playerId), ["sixHigh"]);
});

test("full houses are ranked by the three-of-a-kind rather than the highest card", () => {
  const board = cards("2s 2d 3h 3c As");
  const players = [
    { playerId: "twos", cards: cards("2h Ah") },
    { playerId: "threes", cards: cards("3s Kh") },
  ];
  assert.equal(findWinners(players, board)[0].playerId, "threes");
});

test("pair ties use every kicker, not only the pair rank", () => {
  const players = [
    { playerId: "queen", cards: cards("Qh 9c") },
    { playerId: "king", cards: cards("Kh 9d") },
  ];
  assert.equal(findWinners(players, cards("As Ad 7c 4d 2h"))[0].playerId, "king");
});

test("the best five community cards can produce an exact tie", () => {
  const players = [
    { playerId: "first", cards: cards("2h 3c") },
    { playerId: "second", cards: cards("4h 5d") },
  ];
  assert.equal(findWinners(players, cards("As Ks Qs Js Ts")).length, 2);
});

test("partial boards cannot be evaluated as complete hands", () => {
  assert.throws(() => solveHand(cards("As Kd")), /five to seven/);
});