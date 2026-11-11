import { randomId } from "./random-id.js";
import { createDataStore } from "./data-access.js";

export const createRoomStore = () => {
  const rooms = new Map();
  const findRoom = (roomId) => {
    const room = rooms.get(roomId);
    if (!room) throw new Error("Room not found. Check the room ID or create a new room.");
    return room;
  };
  const authenticate = (room, sessionToken) => {
    const playerId = room.sessions.get(sessionToken);
    if (!playerId) throw new Error("Your session is invalid. Join the room again.");
    return playerId;
  };
  const snapshot = (room, playerId) => {
    const { players, table } = room.game.getState();
    return {
      roomId: room.roomId, hostId: room.hostId, playerId, version: room.version, table,
      players: players.map((player) => ({
        ...player,
        cards: player.playerId === playerId || player.showCards
          ? player.cards : player.cards.map(() => null),
      })),
    };
  };
  const addSession = (room, name) => {
    const playerId = room.game.addPlayer(name);
    const sessionToken = randomId(32);
    room.sessions.set(sessionToken, playerId);
    if (!room.hostId) room.hostId = playerId;
    room.version++;
    return { ...snapshot(room, playerId), sessionToken };
  };
  const createRoom = (name) => {
    const roomId = randomId(12);
    const room = { roomId, game: createDataStore(), sessions: new Map(), hostId: null, version: 0, actions: new Map() };
    const result = addSession(room, name);
    rooms.set(roomId, room);
    return result;
  };
  const joinRoom = (roomId, name) => addSession(findRoom(roomId), name);
  const getRoom = (roomId, sessionToken) => {
    const room = findRoom(roomId);
    return snapshot(room, authenticate(room, sessionToken));
  };
  const command = (roomId, sessionToken, request) => {
    const room = findRoom(roomId);
    const playerId = authenticate(room, sessionToken);
    const { action, actionId, expectedVersion, raiseAmount, startingChips } = request;
    if (typeof actionId !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(actionId)) {
      throw new Error("A valid action ID is required.");
    }
    const actionKey = `${playerId}:${actionId}`;
    if (room.actions.has(actionKey)) return snapshot(room, playerId);
    if (expectedVersion !== room.version) throw new Error("The table changed. Wait for the update and try again.");
    const hostActions = ["newGame", "nextHand", "dealCard", "showdown"];
    if (hostActions.includes(action) && playerId !== room.hostId) throw new Error("Only the host can use dealer controls.");
    if (action === "newGame") {
      if (startingChips === undefined) throw new Error("Starting chips are required.");
      room.game.startHand(startingChips);
    } else if (action === "nextHand") room.game.startHand();
    else if (action === "dealCard") room.game.dealCommunityCard();
    else if (action === "showdown") room.game.showdown();
    else if (action === "revealCards") room.game.revealCards(playerId);
    else if (action === "leave") {
      room.game.removePlayer(playerId);
      room.sessions.delete(sessionToken);
      if (room.hostId === playerId) room.hostId = room.game.getState().players[0]?.playerId ?? null;
    } else room.game.act(playerId, action, raiseAmount);
    room.version++;
    room.actions.set(actionKey, true);
    if (room.actions.size > 2000) room.actions.delete(room.actions.keys().next().value);
    const result = snapshot(room, playerId);
    if (!room.sessions.size) rooms.delete(roomId);
    return result;
  };
  return { createRoom, joinRoom, getRoom, command };
};