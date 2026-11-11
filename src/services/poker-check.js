import pokerSolver from "pokersolver";

const suitCodes = { spades: "s", clubs: "c", hearts: "h", diamonds: "d" };

export const solveHand = (cards) => {
  if (cards.length < 5 || cards.length > 7) {
    throw new Error("A poker hand requires five to seven cards.");
  }
  return pokerSolver.Hand.solve(cards.map(({ suit, value }) =>
    `${value === "10" ? "T" : value}${suitCodes[suit]}`));
};

export const findWinners = (players, communityCards) => {
  const hands = players.map((player) => solveHand([...player.cards, ...communityCards]));
  const winningHands = pokerSolver.Hand.winners(hands);
  return players.filter((player, index) => winningHands.includes(hands[index]));
};