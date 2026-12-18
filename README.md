# THE GALE LEDGER

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-galeledger-20261219/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Abkhas/card-galeledger-20261219/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

**Block PIER 14 — or eat 14 and lose CHAIN ×3.**

A 3-lane card battler (NORTH / PIER / SOUTH) against 18 rivals whose
next three moves are always face-up with exact numbers
(NEXT STRIKE PIER 8 · THEN +8 WARD, summon SOUTH 9 · THEN DRAIN 4 COIN,
STRIKE NORTH 12). Three priced resources interlock every turn —
⚡ VOLT plays cards, ● COIN braces and rerolls, 🛡 WARD absorbs lane
strikes — and same-suit plays in a row raise CHAIN, so a lane strike is
printed arithmetic on the table: `(6 + 4) × CHAIN 3 = 30 → ADMIRAL ROOK
34 → 8 (ward 4 eats 4)`. Break suit and CHAIN resets to ×1; leave a lane
open and its INCOMING number eats your WARD then your HP: blind play is
negative-EV. Every turn offers three numbered priced options:
1 BRACE THE PIER (2 COIN, incoming 14 → 5, +6 WARD),
2 CHAIN STRIKE (3 VOLT, lane sum × chain into the rival),
3 REROLL + DRAW (3 COIN, chain resets). Deck/discard counts, rival hand,
relics and a paid contract are all on the table.

Four suits told apart by colour **and** shape — EMBER ●, GALE ▲,
BLOOM ◆, DUSK ■. Beat a rival and draft 1 of 3 cards into your deck;
relics and contracts accumulate toward THE FINAL ENTRY.

**120 cards, 18 rivals (6 bosses), 36 relics, 30 contracts** — every
count summed from the game data by `tools/verify.mjs`, which also runs a
greedy bot (braces heavy lanes, chains same-suit, strikes at ×2+) through
the real engine: **170/190 duels won**.

Play: 1–6 pick a hand card, click a lane to play it, buttons 1–3 are the
priced options, SPACE ends the turn and takes her face-up move. Serve the
folder and open `game/index.html` in a desktop browser; no network, no
build, sound synthesized in `game/src/audio.js`. Verify with
`node tools/verify.mjs`.
