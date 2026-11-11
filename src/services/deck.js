const suits = ["spades", "clubs", "hearts", "diamonds"];
const values = ["2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K", "A"];

export const createDeck = () =>
  suits.flatMap((suit) => values.map((value) => ({ suit, value })));

export const drawCard = (deck, random = Math.random) => {
  if (!deck.length) throw new Error("The deck is empty.");
  const index = Math.floor(random() * deck.length);
  return deck.splice(index, 1)[0];
};