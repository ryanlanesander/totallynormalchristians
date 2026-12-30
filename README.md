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
- `hangeul.js`, `hangeul-deal.js` and `hangeul-deals-data.js`: Hangeul Solitaire, a drill for syllable blocks. Each game picks 4 starting blocks and up to 4 words for each (`FOCUS` and `PER_FOCUS`). The word list, with romanizations, meanings, emojis and memory tips, is `WORDS` in `hangeul-deal.js`; give any new starting block at least 4 words. Any block showing in any pile can be played: a starting block opens an empty area, and later blocks build a word there. Matching blocks are interchangeable, so an open area can become any word left that fits. A finished word frees its area. Only 5 words can be open at once (`AREAS`). When nothing can be played, the game offers an undo or a restart of the same deal. A switch shows or hides romanizations; blocks show how they sound alone, and words show how they're really pronounced. `tools/find-hangeul-deals.js` picks the deals: a bot making simple choices plays each one many times, and a deal is kept if the bot wins neither too rarely nor too often and a referee can replay one of its wins. After changing the words or any of those numbers, run `node tools/find-hangeul-deals.js 300` to rebuild the list.

## Rosy Bingsoo Town

A game on its own page, `/bingsoo-town`: grow crops, turn them into toppings, build bingsoo for customers, and spend the coins on land, buildings and decorations. It isn't linked from the home page yet. Its coins are separate from the site's coin wallet.

- `bingsoo-town.js`: the game. The lists at the top are the whole balance: goods, growing times, recipes, prices, land, levels and Eun's goals.
- `bingsoo-town-lessons.js`: the mini games for teaching travelers a job (`JOBS` at the top). From level 2, travelers looking for work stop by the river. Teach one a job, then hire them if there's a free room: the shop has one and each neighbour's house has two. Stars from the lesson set how fast a helper works (`TEAM` in `bingsoo-town.js`), and each finished job pays them 1 coin. Helpers only work while the page is open. Travelers are listed in `TOWN_FOLK` in `bingsoo-town-art.js`.
- This is a community game rather than a business one. Helpers come in off the road with real struggles, and trust (`CARE` in `bingsoo-town.js`) grows slowly. They have low days, go missing and have to be found, or take coins and are let go until they come back changed. Kind words they say are kept on their page. Only deep trust brings new ideas, which quietly improve the shop. Every story, reply, kind word, idea and prayer line is in `bingsoo-town-hearts.js`.
- A day lasts 7 minutes of open play (`DAY`) and ends with evening prayer; days aren't counted anywhere the player can see. Prayer pays no reward on purpose, and a player's own intention is never saved. Customers give up if they wait too long (`WAIT`).
- Thefts are sized to how merciful the player has been (`MERCY` and `THEFT` in `bingsoo-town.js`): a small share of the coins at first, up to a fifth for someone who gives and forgives as a habit. The measure is kept in `S.mercy`, fades a little each morning, and is never shown to the player. Bowls given to hungry people who can't pay (`TOWN_HUNGRY` in `bingsoo-town-art.js`) and the jar at evening prayer (`TOWN_JAR` in `bingsoo-town-hearts.js`) count towards it, along with how helpers are treated.
- A second helper can share the garden once it has 10 plots (`TWO_GARDENERS` in `bingsoo-town.js`), which is more than one gardener can keep going.
- Trust grows mostly by talking, once a day with each helper (`chat`): a few facts first, then a story that carries on from day to day (`TOWN_STORIES` in `bingsoo-town-hearts.js`), then quiet time together (`TOWN_QUIET`). A repeated gift adds nothing until `CARE.again` days have passed.
- Little lights over a helper's hearts mark where their ideas come (`ideaMarks`, from `CARE.ideas`), and light up once the idea has been shared.
- The mullebanga (water mill, `WATERMILL` in `bingsoo-town.js`) replaces the millstone: feed the builders, raise the wheel together in a mini game, and it grinds 3 times faster from the river. Prioritizing a builder food (`S.first`) makes helpers produce it first and stops them serving or cooking with it; the player can still use it by hand. Crates on Jang's cart have the same button (`first` on the crate).
- `bingsoo-town-friends.js`: the helpers and each other. Faith, hope and love (who has which gift, and whose struggle it helps), two scenes for every pair, and what each one says when they leave, write or come back. The odds are in `SIDE`, `LEAVE` and `BACK` in `bingsoo-town.js`.
- `bingsoo-town-felt.js`: the felt look, which players unlock with coins and switch on in the menu (`S.felt` is owned, `S.look` is worn; the page gets the class `felt`). Drawings stay flat with dark outlines in the source; this recolours the outlines, adds shadows, stitches, fibres and fuzzy edges when they are turned into sprites. Anything drawn often should go through `patch` in `bingsoo-town-scene.js`, so it's sewn once and stamped after that.
- `bingsoo-town-scene.js`: everything drawn on the canvas (buildings, people, ground).
- `bingsoo-town-art.js`: the small drawings. Portraits, toppings and bowls are copied from `index.html`, so change them in both places.
- `bingsoo-town.html` and `bingsoo-town.css`: the page, buttons and panels.
- The town is saved in the player's browser (`tnc.bingsooTown.v1`) with clock times, so crops and kitchens keep going while the page is closed.
- When the game is opened as a Claude artifact, the town is also saved to the player's account (`Cloud` in `bingsoo-town.js`), because browser storage can be cleared there. The website version doesn't use this.

## Coins and issues

- A solitaire win pays 100 coins (150 in Draw 3), plus 25 if finished in under 5 minutes.
- Solitaire's Sloth Meter allows 7 missed taps (a tap on a face-up card with nowhere to go). After that, tapping is off for the game and cards must be dragged. The menu bar shows only the live multiplier; tapping it opens the full ranking, and a new rank's title animates over the table. The Sloth rank multiplies the win: ×2 (0 misses), ×1.5 (1–2), ×1.25 (3–4), ×1.1 (5–6), ×1 (7). Ranks and multipliers are `SLOTH_RATINGS` at the top of `solitaire.js`.
- Bingsoo Rush pays 5 coins per bowl, plus 20 for serving 12 or more in a round.
- Bingsoo Tower pays 2 coins per layer plus 10 for every tower served, paid as soon as it's served.
- Hangeul Solitaire pays 10 coins per word spelled, plus 50 for spelling every word in a deal.
- Skins cost 75 to 150 coins; Sunny Shop is free. Players can preview any skin before buying.
- Issues and their prices are the `ISSUES` list at the top of `solitaire.js`. Issue 1 is free (`cost: 0`) and links to WEBTOON; Issues 2 and 3 are coming soon.
- Coins, unlocks and the game in progress are saved in the player's browser (`localStorage`). Nothing is stored on a server, so they don't carry across devices and a determined player could edit them.
