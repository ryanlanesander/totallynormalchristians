#!/usr/bin/env node
/* Puts edits from the writers' room into the game's files. Usage: node tools/town-room/apply.js edits.json [--write]
   edits.json is a list of the page's saved records, { path, text, was }. Only the words between the quotes change, so the
   files keep their layout and comments. An edit is skipped, and named, if the game's line has changed since it was made.
   Notes (note.*) are never applied. Without --write it only says what it would do. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '../..'), write = process.argv.includes('--write');
const FILES = ['bingsoo-town-art.js', 'bingsoo-town-hearts.js', 'bingsoo-town-friends.js', 'tools/town-room/bios.js'];
const src = Object.fromEntries(FILES.map((f) => [f, fs.readFileSync(path.join(root, f), 'utf8')]));
function load(s) {
  const window = {}, c = vm.createContext({ window }); FILES.forEach((f) => vm.runInContext(s[f], c));
  const by = (l) => Object.fromEntries(l.map((k) => [k.id, k])), W = window;
  return { hearts: W.TOWN_HEARTS, stories: W.TOWN_STORIES, road: W.TOWN_ROAD, pals: W.TOWN_PALS, knacks: W.TOWN_KNACKS, jar: W.TOWN_JAR, quiet: W.TOWN_QUIET, gifts: W.TOWN_GIFTS, giftOf: W.TOWN_GIFT_OF, stay: W.TOWN_STAY, bios: W.TOWN_BIOS, folk: by(W.TOWN_FOLK), faces: by(W.TOWN_FACES), hungry: by(W.TOWN_HUNGRY) };
}
const get = (o, p) => p.split('.').reduce((q, k) => (q == null ? q : q[k]), o);
const quote = (t) => "'" + t.replace(/\\/g, '\\\\').replace(/'/g, '’').replace(/\s*\n\s*/g, ' ') + "'";
const list = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); let cur = load(src), done = 0, bad = 0;
const flat = (o) => JSON.stringify(o);
for (const { path: p, text, was } of list) {
  if (p.startsWith('note.')) continue;
  const old = get(cur, p), want = quote(text).slice(1, -1).replace(/\\\\/g, '\\');
  if (old === want) { console.log('already in  ' + p); continue; }
  if (typeof old !== 'string' || old !== was) { console.log('SKIPPED, the line has changed since  ' + p); bad++; continue; }
  // Try each place these words appear, and keep the one that changes this line and nothing else
  let ok = false; const target = JSON.parse(flat(cur)), keys = p.split('.'), last = keys.pop(); get(target, keys.join('.'))[last] = want;
  for (const f of FILES) {
    const lit = quote(old); let i = -1;
    while (!ok && (i = src[f].indexOf(lit, i + 1)) >= 0) {
      const next = { ...src, [f]: src[f].slice(0, i) + quote(text) + src[f].slice(i + lit.length) }; let got; try { got = load(next); } catch (e) { continue; }
      if (flat(got) === flat(target)) { src[f] = next[f]; cur = got; ok = true; }
    }
    if (ok) break;
  }
  if (ok) { done++; console.log('changed     ' + p); } else { bad++; console.log('NOT FOUND  ' + p); }
}
if (write) FILES.forEach((f) => fs.writeFileSync(path.join(root, f), src[f]));
console.log(done + ' changed, ' + bad + ' need a look' + (write ? '' : ' (nothing written)')); process.exitCode = bad ? 1 : 0;
