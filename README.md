# Totally Normal Christians

The website for [totallynormalchristians.com](https://totallynormalchristians.com). A plain static site with no build step: edit the files, push to `main`, and Vercel publishes it.

- `index.html`: the coming soon page, the drawings (suits, character portraits, bingsoo, coin) and the page layout.
- `styles.css`: all styling.
- `solitaire.js`: Rosy Bingsoo Solitaire (Klondike, Draw 1 or Draw 3), the coin wallet and the issue shop.

## Coins and issues

- A win pays 100 coins (150 in Draw 3), plus 25 if finished in under 5 minutes.
- Issues and their prices are the `ISSUES` list at the top of `solitaire.js`. Issue 1 is free (`cost: 0`) and links to WEBTOON; Issues 2 and 3 are coming soon.
- Coins, unlocks and the game in progress are saved in the player's browser (`localStorage`). Nothing is stored on a server, so they don't carry across devices and a determined player could edit them.
