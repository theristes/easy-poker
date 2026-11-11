# Easy Poker

A casual multiplayer poker game for friends, built with React and PeerJS/WebRTC. Create a room, share its ID or link, and play from separate browsers or devices. No Google account or dedicated game server is required.

One browser hosts the game and manages cards, bets, turns, and payouts. Guests connect to that browser using WebRTC and receive only their own unrevealed cards. The app can be hosted on **GitHub Pages**. External signaling is still required, and some networks need a TURN relay. This is a trusted-friends design: the host can inspect all game state.

## Requirements

- Node.js 22.12 or newer; use a supported Node LTS release.
- npm, included with Node.js. Node is needed for development/builds, not for playing the deployed app.
- A modern browser with WebRTC and Web Crypto. Use HTTPS for deployed sites, or localhost for development.

## Run

```sh
npm ci
npm start
```

Open the address Vite prints, normally `http://localhost:5173`. No database or game API is needed. By default, PeerJS uses its public signaling service; availability and limits are controlled by that provider. If the port is occupied, Vite selects another; use `npm start -- --port 5174` to choose one explicitly.

## Play Together

1. Enter your name and select **Create Room**. You become the host.
2. Share **Copy Room Link** or the displayed **Room ID**. Friends open the same deployed app and join with their name and the ID. Rooms support two to ten players; four or five friends is the intended use case.
3. The host selects **New Game** and chooses starting chips. This resets every player's balance.
4. On your turn, call, raise, check, or fold. Updates are pushed through reliable WebRTC data channels rather than polled. Each hand starts with a target bet of ten chips; this is not a blind system.
5. Once all active players match the bet, the host selects **Deal Card**. Repeat until five community cards are visible, then select **Showdown**.
6. **Next Hand** preserves balances. Players below ten chips sit out; **New Game** replenishes everyone. Players can leave only between hands. **If the host leaves, refreshes, or closes the tab, the room ends.** There is no host migration or saved game recovery.

The winner receives the pot automatically when everyone else folds or at showdown. Ties split the pot; odd chips go to tied winners in seat order.

For two players on one computer, open separate tabs and join the same room. Each guest has one connection to the host, not to every other guest. Friends on different networks can use the GitHub Pages URL; they do not need access to your development computer. Prefer a desktop/laptop host that stays awake and keeps the tab open. Mobile browsers may suspend the host in the background.

Guest sessions are stored in sessionStorage, not share links. Guest refresh restores the seat while the host remains open. Closing a guest tab can lose its session; duplicate tabs with copied credentials replace the prior connection rather than duplicate the seat. A lost host connection shows **Reconnecting** and disables actions. **Leave Room** remains available while disconnected. There are no automatic folds, so an absent guest may hold up a hand.

## Commands

| Command | Purpose |
| --- | --- |
| `npm start` / `npm run dev` | Start Vite for static frontend development |
| `npm test` | Run game, ranking, privacy, and peer-client lifecycle tests |
| `npm run build` | Create the production bundle in `dist/` |
| `npm run serve` / `npm run preview` | Preview the built static app, normally on port 4173 |
| `npm audit` | Check installed dependencies against current advisories |

## Deploy On GitHub Pages

1. In the GitHub repository, open **Settings > Pages** and select **GitHub Actions** as the build source.
2. Push these changes to `master` or `main`, or run **Deploy GitHub Pages** from the Actions tab.
3. The included workflow installs dependencies, runs tests, builds, and deploys `dist/`.
4. Open the published URL, usually `https://<owner>.github.io/easy-poker/`, and create a room.

Vite uses relative asset URLs, and shared room links preserve the repository path. No custom-domain or history fallback is required; rooms use a query parameter. Local changes are not published until committed/pushed and the workflow succeeds. To use different signaling or ICE settings in Actions, define the `VITE_*` keys below as repository **Variables** before the build.

## Signaling And TURN

PeerJS signaling exchanges connection setup information; it does not run the poker game. A direct WebRTC connection may fail across restrictive networks. Configure a TURN relay for those cases; no guaranteed application-owned TURN service or credentials are included. Signaling/TURN outages or quotas can prevent joining even while GitHub Pages is available.

Optional build-time settings are listed in [.env.example](.env.example). For local development, put overrides in an ignored `.env.local` file and restart Vite. For Pages, change repository Variables and rebuild.

| Variable | Purpose |
| --- | --- |
| `VITE_PEER_HOST` | Custom PeerServer hostname; blank uses the PeerJS default service |
| `VITE_PEER_PORT` | Custom signaling port, default 443 |
| `VITE_PEER_PATH` | Custom signaling path, default `/` |
| `VITE_PEER_SECURE` | Defaults to `true`; use `false` only for local signaling tests |
| `VITE_ICE_SERVERS` | JSON array of STUN/TURN server definitions; replaces PeerJS ICE defaults |

Example ICE configuration:

```json
[{"urls":"stun:stun.example.com:3478"},{"urls":"turn:turn.example.com:3478","username":"temporary-user","credential":"temporary-credential"}]
```

The hostnames above are placeholders, not working relay services. **Every `VITE_*` value is public in the built JavaScript.** Do not embed private TURN account keys or assume GitHub Secrets hide bundled values. Use restricted/temporary credentials; automated short-lived credential issuance requires an external service. HTTPS pages require secure custom signaling (`wss`). Actual reachability must be tested on your friends' networks.

## Structure

```text
index.html                     Vite HTML entry point
vite.config.js                 React build configuration
src/index.jsx                  React entry point and theme
src/views/home.jsx             Room lobby, private hand, and host/player controls
src/components/deck-card.jsx    Accessible card display
src/services/data-access.js    Game engine running only in the host tab
src/services/room-store.js     Room isolation, sessions, permissions, and private views
src/services/room-host.js      Connection-bound commands and private broadcasts
src/services/room-client.js    PeerJS transport, reconnects, and session storage
src/services/peer-config.js    Signaling and STUN/TURN configuration
src/services/deck.js           Deck creation and unique draws
src/services/poker-check.js    pokersolver adapter and winner selection
src/styles.css                 Layout and card styling
src/test/                      Node regression tests
src/assets/                    Preserved legacy image assets
spec.md                        Behavior, architecture, bugs, and roadmap
.github/workflows/             GitHub Pages build/deployment
```

Source filenames use kebab-case; JavaScript values, functions, and data fields use camelCase. React components use PascalCase as required by JSX. Standard filenames and test suffixes retain their conventional forms.

## Limits And Roadmap

- All state lives in the host tab. Host refresh/closure ends the game; there is no persistence or host migration.
- Community cards are dealt individually by the host. There are no automatic betting streets, blinds, dealer rotation, burn cards, side pots, or minimum-raise/reopening rules. Bets that need side pots are rejected rather than partially applied.
- The host is trusted and can inspect or alter the deck and every hand. This is not a cheating-resistant or real-money system.
- Basic small-screen wrapping is included, but the mobile-first workflow and accessibility acceptance checks remain future work.
- React 16 and Material UI 4 remain legacy dependencies. Vite replaces the old build system, but upgrading the UI framework is a separate migration.
- This project models play chips only; real-money play is out of scope.

See [spec.md](spec.md) for the peer protocol, multiplayer risks, mobile requirements, and bug inventory.
