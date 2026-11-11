# Easy Poker Specification

Status: shared room-ID multiplayer implemented; complete mobile UX and production hardening planned.
Reviewed: 2026-11-11.

## 1. Purpose And Scope

Easy Poker is a casual, play-chip community-card poker application. The original implementation combined Google sign-in, a single cloud-backed game, direct client writes, manual dealer controls, and custom hand detection.

This phase removes the cloud dependency and login, translates the application into English, standardizes naming, and preserves multiplayer using a Node.js server with isolated room state.

The replacement data layer lives on the server, not in each browser. All participants connect to the same process, using a room ID to select the table and a separate session credential to identify their seat. No database was specified; server restart loses rooms. Historical cloud records are not migrated.

### Delivered

- English UI, errors, source identifiers, and documentation.
- Kebab-case source and asset filenames; camelCase JavaScript fields and operations. React components use JSX-required PascalCase. Standard tool filenames and `.test.js` suffixes are filename exceptions.
- Named players with generated `playerId` values and independent session credentials rather than external accounts.
- Shared isolated rooms, create/join links, host-only dealer commands, and private per-player snapshots.
- Browser refresh recovery, reconnect polling, stale-version rejection, and bounded action-ID deduplication.
- Initialized state, explicit mutations, cloned snapshots, and unsubscribe callbacks.
- Unique draws and standard best-five-of-seven hand evaluation through `pokersolver`.
- Input validation, turn checks, fold settlement, showdown, ties, and chip conservation.
- Vite development/build tooling and Node regression tests.

### Not Delivered

- Durable persistence, multiple server replicas, automatic room expiration, and abandoned-seat cleanup.
- Disconnect deadlines, automatic folds, host succession after an unannounced disconnect, room closure, or kicks.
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
11. Players may join or leave only between hands. Host departure transfers host to the next seated player. The last departure deletes the room. Refresh resumes the saved session without duplicating seats. Server restart deletes all rooms.

Closing the new-game dialog cancels it. Invalid operations display an English error and must not apply partial mutations. Temporary network failures show Reconnecting and disable actions; sessions remain valid while the server retains the room. Closing a tab does not automatically remove its seat and may lose its session credential.

## 3. Current Architecture

```text
React Home -> room-client -> same-origin JSON HTTP API
  -> room-store -> per-room data-access engine
  -> private versioned snapshot -> browser render

data-access -> deck helpers
data-access -> poker-check adapter -> pokersolver
```

`createRoomStore()` owns a map of rooms, each with a separate `createDataStore()` engine, sessions, host identity, version, and recent command IDs. The browser never imports the engine. `server.js` serves the API and Vite development middleware, or the built app in production. Clients poll once per second after each completed request; one poll is in flight at a time. Commands also return immediate snapshots. Delayed older snapshots cannot replace newer versions.

Session credentials live in per-tab sessionStorage, survive reload, and are sent in the Authorization header. Room links contain only `roomId`. They do not authenticate a player. Network reconnection resumes polling; missing rooms or invalid sessions return the user to the lobby.

### State Contract

| Entity | Fields |
| --- | --- |
| Card | `suit`: `spades`, `clubs`, `hearts`, or `diamonds`; `value`: `2` through `10`, `J`, `Q`, `K`, or `A` |
| Player | `playerId`, `name`, `cards`, `chips`, `betAmount`, `hasFolded`, `showCards`, `isTurn` |
| Table | `cards`, `gameStarted`, `pot`, `currentBet`, `winners` |
| Winner | `playerId`, `name` |
| Store | `players`, remaining `deck`, `table` |
| Client view | `roomId`, `hostId`, own `playerId`, `version`, `players`, `table`; no deck |
| Credentials | `roomId`, private `sessionToken`; stored separately from rendered game state |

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
- Host restrictions and private-card projections are enforced server-side. There is no action timeout or automatic disconnect handling.
- Current pseudorandom draws are not certified for adversarial or real-money play.

## 5. Bugs And Errors

These legacy findings were identified by reading the original implementation. Fixed findings have either direct regressions or are removed with their obsolete code paths; not every historical failure was reproduced against a live backend.

| Priority | Legacy finding | Disposition |
| --- | --- | --- |
| High | Rounded random indexes could select past the final available card | Fixed: floor-based draw, exhaustion guard, boundary regression |
| High | Parallel cloud reads/writes could deal duplicate cards and lose state changes | Replaced: synchronous per-room server mutations, version checks, and action-ID deduplication |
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
| High | Server restart loses every room; replicas cannot share rooms | Durable storage and an atomic shared-room authority |
| High | Departed/closed-tab players can strand a turn or host role | Disconnect grace periods, automatic folding, and host succession |
| High | No rate limits, room quotas, expiry, or hardened public deployment | Lifecycle/resource controls, HTTPS, and production session policy |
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
- Each participant receives a separate unguessable session credential. Refresh/reconnect restores their existing seat rather than creating a duplicate.
- Players join the lobby; active hands reject new seats until an agreed hand-boundary policy is implemented.
- Rooms accept up to ten players, require two eligible seats to start, and expose waiting/playing/finished state through table fields. Explicit closed/expired states are not implemented.
- Explicit host leave between hands transfers the role. Temporary disconnect retains the seat and polls on recovery. Kicks, closure, expiration, and disconnect deadlines remain follow-up work.
- The host starts games and controls dealer operations; each participant may act only for their own seat.

### HTTP Service Contract

Implemented with Node's HTTP server and same-origin JSON requests. Every POST requires `Content-Type: application/json`; request bodies are limited to 8 KiB. Authenticated requests use `Authorization: Bearer <sessionToken>`. Error bodies contain `message`.

| Route | Input | Result |
| --- | --- | --- |
| `POST /api/rooms` | `name` | HTTP 201: new room view plus own `sessionToken` |
| `POST /api/rooms/:roomId/join` | `name` | HTTP 201: joined view plus own `sessionToken` |
| `GET /api/rooms/:roomId` | Authenticated session | Current private view; also resumes a saved session |
| `POST /api/rooms/:roomId/commands` | `actionId`, `expectedVersion`, `action`, optional `raiseAmount` / `startingChips` | Updated private view or rejection |

Host actions are `newGame`, `nextHand`, `dealCard`, and `showdown`. Player actions are `call`, `check`, `raise`, `fold`, `revealCards`, and `leave`. The server derives the actor from the credential and ignores client-supplied player identities. `newGame` requires `startingChips`. Invalid sessions return 401; forbidden dealer commands return 403; missing rooms return 404; stale versions return 409; rule violations return 400.

Mutations are synchronous within one process and advance the room version once. Each room remembers the latest 2,000 successful action IDs scoped to the participant; retrying a remembered ID returns the current view without repeating the mutation. This bounded cache is not indefinite idempotency. Client controls block duplicate in-flight submissions. Empty rooms are removed after the final explicit leave.

Settings, hands, and sessions must be scoped by `roomId`; there must be no global table singleton across rooms on the server.

### Integrity And Privacy

- The server owns the deck, draws, balances, turns, validation, and settlement. Random room IDs and session credentials use Node crypto; gambling-grade randomness is not certified.
- Clients never receive the undealt deck or others' unrevealed cards, including through reconnect payloads, logs, or errors.
- Validate values, capacity/state, ownership, and host rights on the server. Disabled buttons are not a security boundary.
- Process actions atomically per room. Version checks prevent stale actions; `actionId` makes retries idempotent and payouts cannot repeat.
- Room IDs use 12 random bytes, and credentials use 32 random bytes. IDs alone permit joining an available lobby, not acting as an existing player.
- Credentials stay out of share URLs and ordinary views. sessionStorage provides refresh recovery, not protection against same-origin script compromise.
- Join throttling, optional passcodes, operational quotas, and TLS termination remain deployment requirements before untrusted public use.

### Verified And Remaining Acceptance

1. A host creates a room; a second browser joins with its ID without an account.
2. Invalid/missing rooms and sessions return errors. Closed/expired-room policies remain unimplemented; temporary network failure displays Reconnecting.
3. Two rooms remain isolated, including simultaneous actions and reconnects.
4. A participant sees only their own hole cards; network payload inspection confirms privacy.
5. Out-of-turn actions, spoofed player/host identity, stale versions, and duplicate actions are rejected safely.
6. Refresh restores a seat; reconnect does not duplicate cards, bets, or payouts.
7. One-process synchronous mutations and version checks reject conflicting updates; repeatable load/concurrency tests remain follow-up work.
8. Explicit host leave transfers ownership and active-hand joins are rejected. Expiration and unannounced host-disconnect policies remain unimplemented.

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

Current gates: `npm ci`, `npm test`, `npm run build`, `npm audit`, and two-tab browser checks of create/join, shared betting/showdown, private response payloads, and refresh recovery. The production server root and room API are smoke-tested together. No external account credentials or cloud services are required.

Automated tests cover independent HTTP clients, room isolation, privacy, host/player permissions, stale versions, repeated IDs, resumption, and explicit host transfer. Commit a repeatable multi-browser suite and add load, disconnect/lifecycle, and physical-device tests before public production release.

Advisory status is time-dependent. A clean audit does not make the legacy UI stack actively supported or certify application security.

## 9. Remaining Decisions

- Choose production hosting, persistence, and whether polling should become a push transport.
- Choose manual social-table rules versus complete Hold'em; define blinds, betting streets, minimum raises, all-in/side pots, and dealer rotation first.
- Define disconnect grace periods, host succession, room expiration, and in-hand leave policy.
- Decide whether a room needs an optional passcode in addition to its shareable ID.
- Choose the React/component-library upgrade path and a repeatable browser-test runner.