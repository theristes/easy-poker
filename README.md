# Easy Poker

A multiplayer poker game built with React and Node.js. Create a room, share its ID or link, and play from separate browsers or devices. No Google account or external service is required.

The server owns each room's cards, bets, turns, and payouts. Each participant controls only their own seat and receives only their own unrevealed cards. Browser refresh restores the session; server restart clears all rooms. Full mobile UX and complete Hold'em betting rules remain future work.

## Requirements

- Node.js 22.12 or newer; use a supported Node LTS release.
- npm, included with Node.js.

## Run

```sh
npm ci
npm start
```

Open `http://localhost:5173`. One Node process serves both the app and room API. No database or credentials are needed. If the port is occupied, set another explicitly, for example `PORT=5174 npm start`.

## Play Together

1. Enter your name and select **Create Room**. You become the host.
2. Share **Copy Room Link** or the displayed **Room ID**. Other players open the same server, select **Join Room**, and enter their name and the ID. Rooms support two to ten players.
3. The host selects **New Game** and chooses starting chips. This resets every player's balance.
4. On your turn, call, raise, check, or fold. Every participant sees shared updates, normally within a second. Each hand starts with a target bet of ten chips; this is not a blind system.
5. Once all active players match the bet, the host selects **Deal Card**. Repeat until five community cards are visible, then select **Showdown**.
6. **Next Hand** preserves balances. Players below ten chips sit out; **New Game** replenishes everyone. Players can leave only between hands. If the host leaves, the next seated player becomes host.

The winner receives the pot automatically when everyone else folds or at showdown. Ties split the pot; odd chips go to tied winners in seat order.

For two players on one computer, open separate tabs and join the same room. Each tab keeps its own session. For other devices on your Wi-Fi, use the computer's LAN address, such as `http://192.168.1.20:5173`, instead of `localhost`. The server binds to all interfaces by default; your firewall must allow incoming connections. Copy links from the LAN-address page so they work on the other devices. Clipboard access may require HTTPS; the displayed ID can always be copied manually.

Sessions are stored in sessionStorage, not in share links. Refresh keeps your seat; closing the tab can lose its session. Temporary network failures show **Reconnecting** and disable actions until polling resumes. There are no disconnect timeouts or automatic folds yet, so an absent player's turn waits for them to return.

## Commands

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run dev` | Start the shared room server with Vite development middleware |
| `npm test` | Run game, ranking, room-privacy, and HTTP integration tests |
| `npm run build` | Create the production bundle in `dist/` |
| `npm run serve` / `npm run preview` | Serve the built app and multiplayer API together |
| `npm audit` | Check installed dependencies against current advisories |

For a built deployment, run `npm run build` followed by `npm run serve`. Set `HOST` and `PORT` as needed. Static hosting of `dist/` alone will not provide multiplayer. All participants must reach the same Node process; multiple replicas do not share in-memory rooms. Use HTTPS through a reverse proxy for public deployment. The VS Code launch configuration uses port 5173.

## Structure

```text
index.html                     Vite HTML entry point
server.js                      Combined Node app/API server
vite.config.js                 React build configuration
src/index.jsx                  React entry point and theme
src/views/home.jsx             Room lobby, private hand, and host/player controls
src/components/deck-card.jsx    Accessible card display
src/services/data-access.js    Server-side game engine used per room
src/services/room-store.js     Room isolation, sessions, permissions, and private views
src/services/room-api.js       JSON HTTP API
src/services/room-client.js    Browser API requests and session storage
src/services/deck.js           Deck creation and unique draws
src/services/poker-check.js    pokersolver adapter and winner selection
src/styles.css                 Layout and card styling
src/test/                      Node regression tests
src/assets/                    Preserved legacy image assets
spec.md                        Behavior, architecture, bugs, and roadmap
```

Source filenames use kebab-case; JavaScript values, functions, and data fields use camelCase. React components use PascalCase as required by JSX. Standard filenames and test suffixes retain their conventional forms.

## Limits And Roadmap

- Rooms and sessions live in one server's memory. Restart recovery, multiple server replicas, room expiration, and abandoned-seat cleanup are not implemented.
- Community cards are dealt individually by the host. There are no automatic betting streets, blinds, dealer rotation, burn cards, side pots, or minimum-raise/reopening rules. Bets that need side pots are rejected rather than partially applied.
- This is a casual-play implementation, not a hardened public service: add rate limits, secure production session handling, room lifecycle policies, and operational limits before opening it to untrusted traffic.
- Basic small-screen wrapping is included, but the mobile-first workflow and accessibility acceptance checks remain future work.
- React 16 and Material UI 4 remain legacy dependencies. Vite replaces the old build system, but upgrading the UI framework is a separate migration.
- This project models play chips only; real-money play is out of scope.

See [spec.md](spec.md) for the implemented room API, remaining multiplayer risks, mobile requirements, and bug inventory.
