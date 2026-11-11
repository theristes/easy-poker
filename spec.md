# Easy Poker Specification

Status: browser-hosted WebRTC multiplayer and static GitHub Pages deployment implemented; complete mobile UX planned.
Reviewed: 2026-11-11.

## 1. Purpose And Scope

Easy Poker is a casual, play-chip community-card poker application. The original implementation combined Google sign-in, a single cloud-backed game, direct client writes, manual dealer controls, and custom hand detection.

This phase removes the original cloud dependency and login, translates the application into English, standardizes naming, and preserves multiplayer using a trusted friend's browser as the game host.

The host runs the game engine in memory. Guests connect through reliable PeerJS/WebRTC data channels using the host's peer ID as the room ID. External signaling is required, and restrictive networks may need TURN. No dedicated game server, database, or Node process is needed for deployed play. Historical cloud records are not migrated.

### Delivered

- English UI, errors, source identifiers, and documentation.
- Kebab-case source and asset filenames; camelCase JavaScript fields and operations. React components use JSX-required PascalCase. Standard tool filenames and `.test.js` suffixes are filename exceptions.
- Named players with generated `playerId` values and independent session credentials rather than external accounts.
- Shared isolated rooms, create/join links, host-only dealer commands, and private per-player snapshots.
- Guest refresh recovery, peer reconnection, stale-version rejection, and bounded action-ID deduplication.
- Static build with repository-relative assets and room links, plus a GitHub Pages deployment workflow.
- Initialized state, explicit mutations, cloned snapshots, and unsubscribe callbacks.
- Unique draws and standard best-five-of-seven hand evaluation through `pokersolver`.
- Input validation, turn checks, fold settlement, showdown, ties, and chip conservation.
- Vite development/build tooling and Node regression tests.

### Not Delivered

- Durable persistence, host refresh recovery, host migration, and abandoned-seat cleanup.
- Disconnect deadlines, automatic folds, and kicks. An explicit host leave does end the room.
- Public-service hardening such as rate limiting, resource quotas, and production session policies.
- A complete Hold'em betting engine or real-money support.
- A full mobile-first redesign or a React/Material UI major-version upgrade.

## 2. Current User Journey

1. Enter a name and create a room. The creator becomes host and receives a shareable room ID/link.
2. Other browsers/devices join with that ID and their names. Names are trimmed, required, and limited to 40 characters. Duplicate names are allowed because identity is `playerId`. Rooms allow up to ten seats, with two eligible players required to start.
3. The host starts a game with an integer balance between 10 and 1,000,000 per player. Existing balances are replaced only after validation.
4. Two unique hole cards are dealt to each eligible player. The first eligible seat acts first; dealer rotation is not implemented.
5. Each participant sees their own hole cards and controls only their own seat. Opponents' cards remain hidden until explicitly revealed or shown down.
6. Call the target bet, check when matched, raise by a positive integer increment, or fold. The target starts at ten chips and is cumulative across the hand.
7. After all non-folded players match the target, the host manually deals a community card. There can be no more than five community cards.
8. A single remaining player wins immediately. Otherwise, the host triggers showdown after the fifth community card and matched bets.
9. Award and clear the pot exactly once. Tied players split equally; integer remainder chips go to winners in seat order.
10. Start the next hand without resetting balances, or start a new game to reset them. Players below ten chips sit out of subsequent hands. At least two eligible players are required.
11. Players may join or leave only between hands. Guest refresh resumes their seat while the host remains open. Host leave, refresh, navigation, or closure ends the room. There is no host migration. Closing a guest tab may lose the credential needed to recover its seat.

Closing the new-game dialog cancels it. Invalid operations display an English error and must not apply partial mutations. Lost data-channel connections show Reconnecting and disable actions; Leave Room remains available. A disconnected guest's seat is retained until explicit leave or the end of the host session. An abrupt host loss may show Reconnecting indefinitely because an unavailable host cannot confirm room closure.

## 3. Current Architecture

```text
Guest React Home -> room-client -> WebRTC DataChannel
  -> host room-host -> room-store -> data-access engine
  -> per-guest private versioned snapshot -> guest render

Host React Home -> local RoomClient -> room-host
PeerJS signaling -> connection discovery / SDP and ICE exchange
Optional TURN -> relay data when a direct route is unavailable

data-access -> deck helpers
data-access -> poker-check adapter -> pokersolver
```

`createRoomHost()` owns a `createRoomStore()` and a host session, accepts guest data connections, binds them to credentials, and pushes individually filtered snapshots after successful mutations. The host browser imports and executes the engine. Guests download the same static app, but do not execute an authoritative engine for the joined room. No HTTP game API or polling remains. Old snapshot versions cannot replace newer ones.

Per-tab sessionStorage holds `roomId`, `sessionToken`, and `isHost`. Guest reload opens a new peer connection and resumes with that token; host reload cannot reconstruct the game and returns to the lobby with an error. Links contain only `roomId`. After authentication, commands use the identity bound to their connection, not a client-selected player/token. Reusing a token on another connection replaces the prior connection and tells its tab that the seat moved.

### State Contract

| Entity | Fields |
| --- | --- |
| Card | `suit`: `spades`, `clubs`, `hearts`, or `diamonds`; `value`: `2` through `10`, `J`, `Q`, `K`, or `A` |
| Player | `playerId`, `name`, `cards`, `chips`, `betAmount`, `hasFolded`, `showCards`, `isTurn` |
| Table | `cards`, `gameStarted`, `pot`, `currentBet`, `winners` |
| Winner | `playerId`, `name` |
| Store | `players`, remaining `deck`, `table` |
| Client view | `roomId`, `hostId`, own `playerId`, `version`, `players`, `table`; no deck |
| Credentials | `roomId`, private `sessionToken`, `isHost`; stored separately from rendered game state |

All chip amounts are integer units. Opponents' unrevealed cards are replaced with null placeholders in client views. Tokens and the deck never appear in ordinary snapshots. Create/join responses return only the new participant's own token.

### Data Operations

| Operation | Behavior |
| --- | --- |
| `getState()` | Engine-only deep-cloned snapshot including deck/cards; never send it directly to clients |
| `subscribe(listener)` | Immediately emit a snapshot; emit after mutations; return cleanup |
| `addPlayer(name)` | Validate capacity/name, create a local seat, return its ID |
| `removePlayer(playerId)` | Remove a seat between hands; reset an empty table |
| `startHand(startingChips?)` | Deal a hand; optional amount explicitly resets balances |
| `act(playerId, action, raiseAmount?)` | Validate turn and perform `check`, `call`, `raise`, or `fold` |
| `dealCommunityCard()` | Deal one card after matched bets, up to five |
| `revealCards(playerId)` | Make the authenticated seat's dealt cards public to the room |
| `showdown()` | Evaluate remaining players, reveal their hands, and settle once |

### Invariants

- Each dealt card is removed from the deck; no card can be dealt twice in a hand.
- Folded players and players without chips never receive an action turn.
- No action can overspend or create a negative balance. Raises requiring side pots are rejected.
- Playing and settling preserves total player chips plus the pot. An explicit new-game reset is the exception.
- Public cards cannot exceed five, and a completed hand cannot settle again.
- Snapshots cannot mutate internal state; listeners can unsubscribe on unmount.

## 4. Rules Deliberately Simplified

This is a multiplayer manual poker table, not a standards-complete Texas Hold'em engine.

- Ten chips is an opening target, not a small or big blind. There are no antes.
- Bets do not reset by street. A matched player may check; the host decides when to deal.
- Matched bets are checked, but completed betting orbits and check opportunities are not tracked. Dealing/showdown can be triggered without a complete check-around.
- Cards are dealt one at a time, not automatically as flop/turn/river with burn cards.
- Raises have positive-integer and affordability validation, but no minimum-raise or reopening rules.
- All-in is possible when a player can exactly meet the target. Short calls and side pots are unsupported.
- Host restrictions and private-card projections are enforced by the host controller. There is no betting-turn timeout or automatic fold on disconnect.
- Current pseudorandom draws are not certified for adversarial or real-money play.

## 5. Bugs And Errors

These legacy findings were identified by reading the original implementation. Fixed findings have either direct regressions or are removed with their obsolete code paths; not every historical failure was reproduced against a live backend.

| Priority | Legacy finding | Disposition |
| --- | --- | --- |
| High | Rounded random indexes could select past the final available card | Fixed: floor-based draw, exhaustion guard, boundary regression |
| High | Parallel cloud reads/writes could deal duplicate cards and lose state changes | Replaced: synchronous host mutations, version checks, and action-ID deduplication |
| High | Missing initial table/player documents could cause undefined-access failures | Fixed: initialized state and empty-table tests |
| High | Straight detection used unrelated high cards and mishandled wheel ranking | Fixed: maintained evaluator and wheel comparison regression |
| High | Full houses were ranked by an arbitrary highest card instead of the triple | Fixed: full-house comparison regression |
| High | High-card evaluation ignored the board; kickers and exact ties were incomplete | Fixed: combined-hand comparison, board-tie and kicker regressions |
| High | Bets could be invalid, negative, or unaffordable; UI restrictions were not service guarantees | Fixed: service-side validation, turn checks, rejection tests |
| High | No general showdown settlement or split-pot workflow | Added: showdown, payout, pot clearing, tie evaluation |
| Medium | First-hand initialization did not consistently assign an acting player | Fixed: first eligible seat assigned at start |
| Medium | Folding cleared the turn before finding the next seat, potentially jumping backward | Fixed: advance from the actor's original seat |
| Medium | All-in status was overwritten by later actions and could strand turn handling | Replaced: chip-based eligibility and all-in lifecycle regression |
| Medium | Payout paths left a nonzero pot or an apparently active finished hand | Fixed: centralized one-time settlement |
| Medium | Some subscriptions were not returned from effects | Fixed: cleaned-up subscription and unsubscribe regression |
| Medium | A truthiness check hid a player's zero chip balance | Fixed: render numeric balances directly |
| Medium | Dismissing the new-game dialog started a game | Fixed: separate cancellation and submission |
| Medium | The document contained an unclosed CSS block | Fixed: valid Vite HTML entry and external stylesheet |
| Low | The unused logs view imported an icon instead of the list component and had invalid positioning | Removed with unused view |
| Low | Duplicate-card fixtures were not an executable test suite | Replaced with valid deterministic assertions and lifecycle tests |
| High | Old build/dependency tree contained known advisories | Vite migration and compatible lockfile updates; audit clean at verification time |

### Remaining Risks

| Priority | Current limitation | Required follow-up |
| --- | --- | --- |
| High | Host can inspect every card and alter the game | Accepted trusted-friends model; not suitable for real money or untrusted hosts |
| High | Host refresh/closure loses the room; mobile suspension can freeze it | Keep the host awake; migration/persistence is future work |
| High | Some networks cannot establish a direct peer path | Configure and test a TURN relay; no guaranteed relay is bundled |
| Medium | Departed guests can strand a turn | Disconnect grace periods and automatic folding |
| Medium | Signaling service outage, limits, or public TURN credentials can affect availability | Configurable providers, restricted short-lived credentials, and deployment monitoring |
| High | Manual betting is not complete Hold'em | Proven rules engine or explicitly scoped tested implementation |
| Medium | React 16 / Material UI 4 are deprecated | Separate framework migration with interaction tests |
| Medium | Mobile has basic wrapping only | Full workflow, touch, accessibility, and device acceptance testing |
| Medium | Multi-tab browser checks are manual, not a committed suite | Repeatable multi-client end-to-end coverage |

## 6. Implemented Room-ID Multiplayer

### Product Requirements

- No Google login or external account is required.
- The first screen is an actionable create/join-room interface, not a marketing page.
- Creating a room returns a unique opaque `roomId` and makes its creator the host.
- The host can copy the ID and share a link containing it. Participants enter that ID or open the link, provide a display name, and join the same room.
- The ID selects a room; it is not a player identity or an authorization credential.
- Each guest receives a separate unguessable session credential. Guest refresh/reconnect restores their seat while the original host remains available.
- Players join the lobby; active hands reject new seats until an agreed hand-boundary policy is implemented.
- Rooms accept up to ten players, require two eligible seats to start, and expose waiting/playing/finished state through table fields. Explicit closed/expired states are not implemented.
- Explicit host leave ends the room and notifies connected guests. Host refresh/navigation/closure discards the room; no authority migration occurs. Temporary guest disconnect retains the seat and attempts WebRTC resumption. Kicks and disconnect deadlines remain follow-up work.
- The host starts games and controls dealer operations; each participant may act only for their own seat.

### Data-Channel Protocol

Each guest opens one reliable JSON PeerJS data connection to the host. There is no full mesh: five players require four guest-to-host connections. Capacity remains ten seats. The host tracks at most twenty current connections, allows fifteen seconds to authenticate, and rejects request objects over 8 KiB after receipt. These are basic safeguards, not hardened denial-of-service protection.

Requests contain `kind: "request"`, a 32-character random `requestId`, and an `operation`. Responses echo `requestId` with `ok` and either `result` or an English `error`. Snapshots are pushed as `kind: "snapshot"` with a private `view`. They contain no credentials.

| Operation | Input | Result |
| --- | --- | --- |
| Local create | Host name | Host controller, random room/peer ID, and local host session |
| `join` | `name` | Private view and newly issued guest token |
| `resume` | Guest `sessionToken` | Existing seat/view, bound to the new connection |
| `command` | `command` object | Updated private view or rule/authorization rejection |
| Host event | `kind: "roomClosed"` | Guest clears its session and returns to the lobby |
| Host event | `kind: "sessionReplaced"` | Prior tab clears its session when its seat resumes elsewhere |

Command objects contain `actionId`, `expectedVersion`, `action`, and optional `raiseAmount` / `startingChips`. Host actions are `newGame`, `nextHand`, `dealCard`, and `showdown`. Player actions are `call`, `check`, `raise`, `fold`, `revealCards`, and `leave`. The host derives the actor from the connection's bound token and ignores supplied actor identities. Guests cannot resume the host token. `newGame` requires `startingChips`.

Successful mutations advance the version once. The engine remembers the latest 2,000 successful action IDs scoped to participants; a remembered ID cannot spend again. This bounded cache is not indefinite idempotency. UI controls prevent duplicate in-flight submissions. Rejected authenticated commands also trigger a current private snapshot, so a stale client can recover before retrying.

Peer startup and request deadlines are fifteen seconds; connecting a data channel has a twelve-second deadline. Guests attempt reconnection approximately 1.5 seconds after failure, in addition to connection/response timeouts. Leaving or changing rooms cancels retries and rejects pending requests. Host-memory loss is not recoverable by a guest token.

### Static Deployment And Connectivity

Vite's base is `./`, and room URLs retain `location.pathname` with a `room` query parameter. This supports GitHub Pages project paths without a router fallback. The workflow at `.github/workflows/deploy-pages.yml` builds/tests on pushes to `master` or `main` and uploads only `dist/`. Repository Pages settings must select GitHub Actions. No deployment is performed until changes are pushed and the workflow runs successfully.

Default signaling uses PeerJS's public service. `VITE_PEER_HOST`, `VITE_PEER_PORT`, `VITE_PEER_PATH`, and `VITE_PEER_SECURE` select a custom signaling server. `VITE_ICE_SERVERS` supplies a JSON array of STUN/TURN definitions and replaces PeerJS ICE defaults. Blank optional values preserve documented defaults. HTTPS deployment requires secure signaling and access to the configured external services.

No application-owned guaranteed TURN service is bundled. Direct connections may fail on restrictive NAT/firewall combinations without one. All build-time `VITE_*` settings are visible in the static bundle, including any TURN credentials; private provider keys must not be embedded. Temporary/restricted credentials or an external credential issuer are recommended. Signaling and TURN providers may impose quotas or outages outside the application's control.

### Integrity And Privacy

- The host browser owns all game state and is trusted; its user can inspect or modify every hand. This is not a fairness guarantee against the host.
- Guests never receive the undealt deck or others' unrevealed cards through the normal protocol, including reconnect payloads.
- Validate values, capacity/state, ownership, and host rights in the host engine. Disabled buttons are not an authorization boundary.
- Process actions atomically per room. Version checks prevent stale actions; `actionId` makes retries idempotent and payouts cannot repeat.
- Room IDs use 12 random bytes, and credentials use 32 random bytes from Web Crypto. IDs permit joining an available lobby, not acting as an existing player.
- Credentials stay out of share URLs and ordinary views. sessionStorage provides refresh recovery, not protection against same-origin script compromise.
- The ten-seat cap, connection cap, handshake timeout, and message checks limit ordinary misuse; this remains a friends-only design rather than a hardened public service.

### Verified And Remaining Acceptance

1. A host creates a room; a second browser joins with its ID without an account.
2. Invalid/missing rooms and sessions return errors. Closed/expired-room policies remain unimplemented; temporary network failure displays Reconnecting.
3. Rooms remain isolated by peer ID, and the engine's room-isolation regressions remain in place.
4. A participant sees only their own hole cards; network payload inspection confirms privacy.
5. Out-of-turn actions, spoofed player/host identity, stale versions, and duplicate actions are rejected safely.
6. Guest refresh restores a seat without duplication; host refresh ends the room.
7. Synchronous host mutations and version checks reject stale actions; repeated IDs cannot spend twice. Five-player protocol tests verify private views across four guests.
8. Explicit host leave notifies guests that the room ended. Active-hand joins remain rejected. Host migration and automatic disconnected-player cleanup are unimplemented.

## 7. Next Implementation: Mobile UX

- Design the playable table for 320px-wide phones through desktop, portrait and landscape.
- Keep room identity/share, current turn, pot, own stack, and amount to call easy to scan.
- Show community cards and the current player's hand without horizontal page scrolling; keep other seats compact and readable.
- Use a thumb-reachable action area with safe-area spacing and at least 44px interactive targets.
- Distinguish check/call/raise/fold clearly. Show actual call cost and legal raise limits before submission.
- Provide numeric input suitable for mobile keyboards; prevent double submissions and reflect pending server actions.
- Use library icons with accessible names and tooltips where needed. Never communicate turns, folds, or errors using color alone.
- Include loading, reconnecting, stale state, room-not-found, empty lobby, full room, invalid input, and hand-complete states.
- Support keyboard navigation, visible focus, screen-reader labels, suitable contrast, text zoom, and reduced motion.
- Test dialogs with virtual keyboards and long names; no content or actions may be hidden or overlap.
- Do not expose a local multi-seat selector in the real participant workflow.

### Mobile Acceptance

Verify at 320px, 390px, 768px, and desktop widths; include landscape and zoomed text. Exercise create/join/share, betting, error recovery, and reconnect with touch and keyboard. Assert no horizontal document overflow, no inaccessible primary actions, and no overlapping text. Use screenshots plus interaction tests; desktop emulation alone does not certify physical mobile devices.

## 8. Verification And Delivery Gates

Current gates: `npm ci`, `npm test`, `npm run build`, `npm audit`, and two-tab real-WebRTC checks of create/join, shared betting/showdown, private received state, and guest refresh recovery. Verify built assets and shared links under a GitHub Pages-style subpath. No external player accounts are required, but external signaling and possibly TURN are required.

Automated tests cover independent peer clients with an in-memory transport, room isolation, privacy, five-player stars, permissions, stale versions, repeated IDs, resumption, host room closure, and signaling/ICE configuration. Real browser checks additionally exercise PeerJS and actual data channels. Cross-network TURN-only connectivity and physical-device behavior must be tested with actual relay configuration and your friends' devices; local tabs cannot certify those paths.

Advisory status is time-dependent. A clean audit does not make the legacy UI stack actively supported or certify application security.

## 9. Remaining Decisions

- Choose whether to keep the default public signaling service or operate another, and arrange TURN credentials for networks that need relay.
- Choose manual social-table rules versus complete Hold'em; define blinds, betting streets, minimum raises, all-in/side pots, and dealer rotation first.
- Define disconnect grace periods, host succession, room expiration, and in-hand leave policy.
- Decide whether a room needs an optional passcode in addition to its shareable ID.
- Choose the React/component-library upgrade path and a repeatable browser-test runner.