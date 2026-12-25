# Totally Normal Christians

The website for [totallynormalchristians.com](https://totallynormalchristians.com). A plain static site with no build step: edit the files, push to `main`, and Vercel publishes it.

- `index.html`: the coming soon page, the drawings (suits, character portraits, toppings, bingsoo, coin) and the page layout.
- `styles.css`: all styling, including the skins (the `[data-skin="..."]` blocks near the top).
- `common.js`: shared helpers: the coin wallet, saving, pop-up messages, the coin shower, skins and the game tabs.
- `shop.js`: the issue shop and the skin shop (`ISSUES` and `SKINS` lists at the top).
- `solitaire.js`: Rosy Bingsoo Solitaire (Klondike, Draw 1 or Draw 3). The suits are bingsoo flavours, numbered 0 black sesame, 1 strawberry, 2 red bean, 3 soybean powder. 1 and 2 are the pink cards, 0 and 3 the blue ones; the proven deals depend on that pairing, so don't reorder them. Cards A to 10 draw the bingsoo being built: A is the bowl, 2 to 4 the ice, 5 to 10 that flavour's ingredients (`step-N-5` to `step-N-10` in `index.html`).
- `solitaire-fx.js`: the splash when a card lands on its suit's pile. It grows with every rank: words from 5, a shake from 8, Junho and Eun on J and Q, and a topping storm with the finished bowl on K. Players who ask their device for less motion get a pop-up message on K instead.
- `deal.js` and `deals-data.js`: every solitaire game is dealt from a numbered seed in `deals-data.js`, a list of deals that are proven winnable. `tools/find-deals.js` builds that list: a solver plays each candidate deal, and a separate referee replays the solver's moves with the game's rules and keeps the deal only if the replay finishes the game. To make a fresh list, run `node tools/find-deals.js 300` (about 6 minutes). The `tools/` folder isn't published to the site.
- `rush.js`: Bingsoo Rush, a 60-second game of building customers' bingsoo orders from the bottom up.
- `tower.js`: Bingsoo Tower, a catch-and-stack game: slide the bowl to catch falling toppings, reach the order height, then catch the cream crown to serve. The pepper shaker costs a life (3 lives).
- `hangeul.js`, `hangeul-deal.js` and `hangeul-deals-data.js`: Hangeul Solitaire. Players send Hangeul syllable blocks to word areas, in order, to spell Korean words (the word list, with romanizations, meanings, emojis and memory tips, is `WORDS` in `hangeul-deal.js`; tap a word in the list to see its tip). Any block showing in any pile can be played: a word's first block opens an empty area, later blocks go on the one before, and a finished word frees its area. Only 5 words can be open at once; that number is `AREAS` in `hangeul-deal.js` (after lowering it, rebuild the deals). When nothing can be played, the game offers an undo or a restart of the same deal. A switch shows or hides romanizations. Every deal is proven winnable by `tools/find-hangeul-deals.js` (solver plus referee, like solitaire); run `node tools/find-hangeul-deals.js 300` to rebuild the list (a few seconds).

## Coins and issues

- A solitaire win pays 100 coins (150 in Draw 3), plus 25 if finished in under 5 minutes.
- Solitaire's Sloth Meter allows 7 missed taps (a tap on a face-up card with nowhere to go). After that, tapping is off for the game and cards must be dragged. The menu bar shows only the live multiplier; tapping it opens the full ranking, and a new rank's title animates over the table. The Sloth rank multiplies the win: ×2 (0 misses), ×1.5 (1–2), ×1.25 (3–4), ×1.1 (5–6), ×1 (7). Ranks and multipliers are `SLOTH_RATINGS` at the top of `solitaire.js`.
- Bingsoo Rush pays 5 coins per bowl, plus 20 for serving 12 or more in a round.
- Bingsoo Tower pays 2 coins per layer plus 10 for every tower served, paid as soon as it's served.
- Hangeul Solitaire pays 10 coins per word spelled, plus 50 for spelling every word in a deal.
- Skins cost 75 to 150 coins; Sunny Shop is free. Players can preview any skin before buying.
- Issues and their prices are the `ISSUES` list at the top of `solitaire.js`. Issue 1 is free (`cost: 0`) and links to WEBTOON; Issues 2 and 3 are coming soon.
- Coins, unlocks and the game in progress are saved in the player's browser (`localStorage`). Nothing is stored on a server, so they don't carry across devices and a determined player could edit them.
