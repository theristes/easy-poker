import { createDeck, drawCard } from "./deck.js";
import { findWinners } from "./poker-check.js";

const createState = () => ({
  players: [],
  deck: [],
  table: { cards: [], gameStarted: false, pot: 0, currentBet: 10, winners: [] },
});

export const createDataStore = () => {
  let state = createState();
  const listeners = new Set();
  const getState = () => structuredClone(state);
  const publish = () => listeners.forEach((listener) => listener(getState()));
  const subscribe = (listener) => {
    listeners.add(listener);
    listener(getState());
    return () => listeners.delete(listener);
  };
  const getPlayer = (playerId) => {
    const player = state.players.find((entry) => entry.playerId === playerId);
    if (!player) throw new Error("Player not found.");
    return player;
  };
  const activePlayers = () => state.players.filter((player) => !player.hasFolded);
  const requireTurn = (playerId) => {
    const player = getPlayer(playerId);
    if (!state.table.gameStarted || !player.isTurn || player.hasFolded) {
      throw new Error("It is not this player's turn.");
    }
    return player;
  };
  const advanceTurn = (playerId) => {
    const index = state.players.findIndex((player) => player.playerId === playerId);
    state.players.forEach((player) => { player.isTurn = false; });
    for (let offset = 1; offset <= state.players.length; offset++) {
      const player = state.players[(index + offset) % state.players.length];
      if (!player.hasFolded && player.chips > 0) {
        player.isTurn = true;
        break;
      }
    }
  };
  const settleHand = (winners) => {
    const share = Math.floor(state.table.pot / winners.length);
    const remainder = state.table.pot % winners.length;
    winners.forEach((player, index) => { player.chips += share + (index < remainder ? 1 : 0); });
    state.table.winners = winners.map((player) => ({ playerId: player.playerId, name: player.name }));
    state.table.pot = 0;
    state.table.gameStarted = false;
    state.players.forEach((player) => { player.isTurn = false; });
  };
  const addPlayer = (name) => {
    const playerName = String(name ?? "").trim();
    if (!playerName || playerName.length > 40) throw new Error("Enter a name between 1 and 40 characters.");
    if (state.table.gameStarted) throw new Error("Wait until the current hand ends to join.");
    if (state.players.length >= 10) throw new Error("The table is full.");
    const player = {
      playerId: globalThis.crypto.randomUUID(), name: playerName, cards: [],
      chips: 1000, betAmount: 0, hasFolded: false, showCards: false, isTurn: false,
    };
    state.players.push(player);
    publish();
    return player.playerId;
  };
  const removePlayer = (playerId) => {
    getPlayer(playerId);
    if (state.table.gameStarted) throw new Error("Finish the hand before leaving the table.");
    state.players = state.players.filter((player) => player.playerId !== playerId);
    if (!state.players.length) state = createState();
    publish();
  };
  const startHand = (startingChips) => {
    if (state.table.gameStarted) throw new Error("Finish the current hand first.");
    const amount = startingChips === undefined ? undefined : Number(startingChips);
    if (amount !== undefined && (!Number.isSafeInteger(amount) || amount < 10 || amount > 1000000)) {
      throw new Error("Starting chips must be a whole number between 10 and 1000000.");
    }
    const eligible = state.players.filter((player) => (amount ?? player.chips) >= 10);
    if (eligible.length < 2) throw new Error("At least two players with 10 or more chips are required.");
    state.deck = createDeck();
    state.table = { cards: [], gameStarted: true, pot: 0, currentBet: 10, winners: [] };
    state.players.forEach((player) => {
      if (amount !== undefined) player.chips = amount;
      player.hasFolded = player.chips < 10;
      player.cards = player.hasFolded ? [] : [drawCard(state.deck), drawCard(state.deck)];
      player.betAmount = 0;
      player.showCards = false;
      player.isTurn = false;
    });
    state.players.find((player) => !player.hasFolded).isTurn = true;
    publish();
  };
  const act = (playerId, action, raiseAmount = 0) => {
    const player = requireTurn(playerId);
    if (!["fold", "check", "call", "raise"].includes(action)) throw new Error("Unknown action.");
    if (action === "fold") {
      player.hasFolded = true;
      player.isTurn = false;
      if (activePlayers().length === 1) settleHand(activePlayers());
      else advanceTurn(playerId);
    } else {
      const increase = action === "raise" ? Number(raiseAmount) : 0;
      if (!Number.isSafeInteger(increase) || increase < 0 || (action === "raise" && increase === 0)) {
        throw new Error("A raise must be a positive whole number.");
      }
      const targetBet = state.table.currentBet + increase;
      const contribution = targetBet - player.betAmount;
      if (action === "check" && contribution !== 0) throw new Error("Call the outstanding bet or fold.");
      if (contribution > player.chips) throw new Error("Not enough chips. Side pots are not supported yet.");
      if (action === "raise" && activePlayers().some((entry) => entry.chips + entry.betAmount < targetBet)) {
        throw new Error("The raise exceeds another player's available chips. Side pots are not supported yet.");
      }
      player.chips -= contribution;
      player.betAmount = targetBet;
      state.table.currentBet = targetBet;
      state.table.pot += contribution;
      advanceTurn(playerId);
    }
    publish();
  };
  const dealCommunityCard = () => {
    if (!state.table.gameStarted) throw new Error("Start a hand first.");
    if (state.table.cards.length >= 5) throw new Error("The board already has five cards.");
    if (activePlayers().some((player) => player.betAmount !== state.table.currentBet)) {
      throw new Error("All active players must match the bet before dealing.");
    }
    state.table.cards.push(drawCard(state.deck));
    publish();
  };
  const revealCards = (playerId) => {
    const player = getPlayer(playerId);
    if (!player.cards.length) throw new Error("No cards to reveal.");
    player.showCards = true;
    publish();
  };
  const showdown = () => {
    if (!state.table.gameStarted || state.table.cards.length !== 5) throw new Error("Deal all five community cards first.");
    if (activePlayers().some((player) => player.betAmount !== state.table.currentBet)) {
      throw new Error("All active players must match the bet before showdown.");
    }
    const contenders = activePlayers();
    contenders.forEach((player) => { player.showCards = true; });
    settleHand(findWinners(contenders, state.table.cards));
    publish();
  };
  return { getState, subscribe, addPlayer, removePlayer, startHand, act, dealCommunityCard, revealCards, showdown };
};

export const dataStore = createDataStore();