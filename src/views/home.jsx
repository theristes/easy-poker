import React from "react";
import {
  AppBar, Toolbar, Typography, Button, TextField, Dialog, DialogTitle,
  DialogContent, DialogActions, Snackbar, IconButton, Tabs, Tab,
} from "@material-ui/core";
import { Add, Close, ExitToApp, PlayArrow, Visibility, SkipNext, FileCopy } from "@material-ui/icons";
import DeckCard from "../components/deck-card.jsx";
import { createActionId, loadSession, requestRoom, saveSession } from "../services/room-client.js";
import tableLogo from "../assets/icon-40.png";

const Home = () => {
  const [game, setGame] = React.useState(null);
  const [session, setSession] = React.useState(loadSession);
  const [roomId, setRoomId] = React.useState(() => new URLSearchParams(location.search).get("room") ?? "");
  const [joinMode, setJoinMode] = React.useState(() => new URLSearchParams(location.search).has("room") ? "join" : "create");
  const [connection, setConnection] = React.useState("Connecting");
  const [pending, setPending] = React.useState(false);
  const pendingRef = React.useRef(false);
  const [gameOpen, setGameOpen] = React.useState(false);
  const [playerName, setPlayerName] = React.useState("");
  const [startingChips, setStartingChips] = React.useState(1000);
  const [raiseAmount, setRaiseAmount] = React.useState(10);
  const [error, setError] = React.useState("");
  const clearSession = () => {
    saveSession(null);
    setSession(null);
    setGame(null);
  };
  const updateGame = (snapshot) => setGame((current) =>
    !current || current.roomId !== snapshot.roomId || snapshot.version >= current.version ? snapshot : current);

  React.useEffect(() => {
    if (!session) return;
    let active = true;
    let timer;
    let controller;
    const sync = async () => {
      controller = new AbortController();
      try {
        const snapshot = await requestRoom(`/${session.roomId}`, {
          sessionToken: session.sessionToken,
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(10000)]),
        });
        if (active) { updateGame(snapshot); setConnection("Connected"); }
      } catch (failure) {
        if (active) {
          if (failure.status === 401 || failure.status === 404) { clearSession(); setError(failure.message); }
          else setConnection("Reconnecting");
        }
      } finally {
        if (active) timer = setTimeout(sync, 1000);
      }
    };
    sync();
    return () => { active = false; clearTimeout(timer); controller?.abort(); };
  }, [session]);

  const { table, players } = game ?? { table: { cards: [], winners: [], currentBet: 10, pot: 0 }, players: [] };
  const player = players.find((entry) => entry.playerId === game?.playerId);
  const isHost = Boolean(game && game.hostId === game.playerId);
  const unavailable = pending || connection !== "Connected";
  const canAct = Boolean(table.gameStarted && player?.isTurn && !unavailable);
  const amountToCall = player ? Math.max(0, table.currentBet - player.betAmount) : 0;
  const run = async (operation) => {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    try { await operation(); } catch (failure) { setError(failure.message); }
    finally { pendingRef.current = false; setPending(false); }
  };
  const sendCommand = async (action, extra = {}) => {
    const result = await requestRoom(`/${session.roomId}/commands`, {
      sessionToken: session.sessionToken,
      body: { action, actionId: createActionId(), expectedVersion: game.version, ...extra },
    });
    if (action === "leave") clearSession();
    else updateGame(result);
  };
  const joinTable = (event) => {
    event.preventDefault();
    run(async () => {
      const path = joinMode === "create" ? "" : `/${roomId.trim().toLowerCase()}/join`;
      const result = await requestRoom(path, { body: { name: playerName } });
      const credentials = { roomId: result.roomId, sessionToken: result.sessionToken };
      const { sessionToken, ...snapshot } = result;
      if (!saveSession(credentials)) setError("Browser storage is unavailable. Refreshing will require joining again.");
      setSession(credentials);
      setGame(snapshot);
      setRoomId(result.roomId);
      setConnection("Connected");
      setPlayerName("");
      history.replaceState(null, "", `?room=${result.roomId}`);
    });
  };
  const startGame = (event) => {
    event.preventDefault();
    run(async () => { await sendCommand("newGame", { startingChips }); setGameOpen(false); });
  };
  const copyRoomLink = () => run(async () => {
    if (!navigator.clipboard) throw new Error("Clipboard access requires HTTPS. Copy the room ID shown on the table.");
    await navigator.clipboard.writeText(`${location.origin}/?room=${game.roomId}`);
  });

  return (
    <>
      <AppBar position="static" color="primary">
        <Toolbar className="toolbar">
          <img src={tableLogo} width="40" height="40" alt="" />
          <Typography variant="h6" component="h1" className="brand">Easy Poker</Typography>
          {isHost && <Button startIcon={<PlayArrow />} onClick={() => setGameOpen(true)} disabled={unavailable || table.gameStarted || players.length < 2}>New Game</Button>}
          {isHost && <Button startIcon={<SkipNext />} onClick={() => run(() => sendCommand("nextHand"))} disabled={unavailable || table.gameStarted || players.filter((entry) => entry.chips >= 10).length < 2}>Next Hand</Button>}
          {game && <Button startIcon={<FileCopy />} onClick={copyRoomLink} disabled={pending}>Copy Room Link</Button>}
        </Toolbar>
      </AppBar>
      <main>
        {!session && <section className="room-lobby" aria-labelledby="room-title">
          <Typography id="room-title" component="h2" variant="h5">Poker Room</Typography>
          <Tabs value={joinMode} onChange={(event, value) => setJoinMode(value)} aria-label="Room access">
            <Tab value="create" label="Create Room" /><Tab value="join" label="Join Room" />
          </Tabs>
          <form onSubmit={joinTable} className="room-form">
            <TextField id="player-name" required fullWidth label="Player Name" value={playerName} inputProps={{ maxLength: 40 }} onChange={(event) => setPlayerName(event.target.value)} disabled={pending} />
            {joinMode === "join" && <TextField id="room-id" required fullWidth label="Room ID" value={roomId} inputProps={{ maxLength: 24, pattern: "[a-fA-F0-9]{24}" }} onChange={(event) => setRoomId(event.target.value)} disabled={pending} />}
            <Button type="submit" variant="contained" color="primary" startIcon={<Add />} disabled={pending}>{joinMode === "create" ? "Create Room" : "Join Room"}</Button>
          </form>
        </section>}
        {session && <div className="room-heading">
          <span>Room ID: <strong className="room-id">{session.roomId}</strong></span>
          <span role="status">{connection}</span>
          <Button color="primary" startIcon={<ExitToApp />} disabled={pending || Boolean(table.gameStarted)} onClick={() => game && connection === "Connected" ? run(() => sendCommand("leave")) : clearSession()}>Leave Room</Button>
        </div>}
        {game && <>
        <section className="table-status" aria-label="Table status">
          <Typography component="h2" variant="h6">{table.gameStarted ? "Hand in progress" : table.winners.length ? "Hand complete" : "Waiting for players"}</Typography>
          <div className="table-totals">
            <span>Pot <strong>{table.pot}</strong></span>
            <span>Current Bet <strong>{table.currentBet}</strong></span>
            <span>Players <strong>{players.length}/10</strong></span>
          </div>
          {table.winners.length > 0 && <p role="status">Winner{table.winners.length > 1 ? "s" : ""}: {table.winners.map((winner) => winner.name).join(", ")}</p>}
        </section>

        <section aria-labelledby="community-title">
          <div className="section-heading">
            <Typography id="community-title" component="h2" variant="h6">Community Cards</Typography>
            {isHost && <Button color="primary" startIcon={<Add />} disabled={unavailable || !table.gameStarted || table.cards.length === 5} onClick={() => run(() => sendCommand("dealCard"))}>Deal Card</Button>}
            {isHost && <Button color="primary" startIcon={<Visibility />} disabled={unavailable || !table.gameStarted || table.cards.length !== 5} onClick={() => run(() => sendCommand("showdown"))}>Showdown</Button>}
          </div>
          <div className="cards-row board">
            {Array.from({ length: 5 }, (_, index) => <DeckCard key={index} card={table.cards[index]} />)}
          </div>
        </section>

        <section aria-labelledby="players-title">
          <Typography id="players-title" component="h2" variant="h6">Players</Typography>
          <div className="players-grid">
            {players.map((entry) => (
              <article key={entry.playerId} className={`player${entry.isTurn ? " active-player" : ""}`}>
                <h3>{entry.name}{entry.playerId === game.playerId ? " (You)" : ""}{entry.playerId === game.hostId ? " / Host" : ""}</h3>
                <p>{entry.isTurn ? entry.playerId === game.playerId ? "Your turn" : "Acting" : entry.hasFolded ? "Folded" : entry.chips === 0 && table.gameStarted ? "All in" : "Seated"}</p>
                <div className="cards-row small-cards">
                  {entry.cards.map((card, index) => <DeckCard key={index} card={card} hidden={!entry.showCards} />)}
                </div>
                <p>Chips: <strong>{entry.chips}</strong> / Bet: {entry.betAmount}</p>
              </article>
            ))}
          </div>
        </section>

        {players.length > 0 && <section aria-labelledby="actions-title" className="actions-section">
          <Typography id="actions-title" component="h2" variant="h6">Your Hand</Typography>
          {player && <>
            <div className="cards-row private-cards">{player.cards.map((card, index) => <DeckCard key={index} card={card} />)}</div>
            <div className="action-controls">
              <TextField id="raise-amount" label="Raise Amount" variant="outlined" type="number" value={raiseAmount} inputProps={{ min: 1, step: 1 }} onChange={(event) => setRaiseAmount(event.target.value)} disabled={!canAct} />
              <Button variant="contained" color="primary" disabled={!canAct} onClick={() => run(() => sendCommand("raise", { raiseAmount }))}>Raise</Button>
              <Button variant="contained" disabled={!canAct || amountToCall !== 0} onClick={() => run(() => sendCommand("check"))}>Check</Button>
              <Button variant="contained" disabled={!canAct || amountToCall === 0} onClick={() => run(() => sendCommand("call"))}>Call {amountToCall || ""}</Button>
              <Button variant="contained" disabled={!canAct} onClick={() => run(() => sendCommand("fold"))}>Fold</Button>
              <Button color="primary" startIcon={<Visibility />} disabled={unavailable || !player.cards.length || player.showCards} onClick={() => run(() => sendCommand("revealCards"))}>Reveal Cards</Button>
            </div>
          </>}
        </section>}
        </>}
      </main>
      <Dialog open={gameOpen} onClose={() => setGameOpen(false)} aria-labelledby="game-title" fullWidth maxWidth="xs">
        <form onSubmit={startGame}>
          <DialogTitle id="game-title">New Game</DialogTitle>
          <DialogContent><TextField id="starting-chips" autoFocus required fullWidth label="Starting Chips per Player" type="number" value={startingChips} inputProps={{ min: 10, max: 1000000, step: 1 }} onChange={(event) => setStartingChips(event.target.value)} /></DialogContent>
          <DialogActions><Button onClick={() => setGameOpen(false)} disabled={pending}>Cancel</Button><Button type="submit" color="primary" disabled={pending}>Start Game</Button></DialogActions>
        </form>
      </Dialog>
      <Snackbar open={Boolean(error)} message={error} onClose={() => setError("")} action={<IconButton color="inherit" aria-label="Dismiss error" onClick={() => setError("")}><Close /></IconButton>} />
    </>
  );
};

export default Home;