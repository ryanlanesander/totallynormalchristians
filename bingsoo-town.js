/* Rosy Bingsoo Town: grow, make, serve and build around the shop.
   The lists at the top (GOODS, CROPS, BUILDINGS, RECIPES, SHOP_ITEMS, REGIONS, GOALS) are the whole balance of the game.
   Everything runs on saved clock times, so crops and kitchens keep going while the page is closed. */
(() => {
  'use strict';
  const { P, HW, HH, pic, label, bubble } = window.TOWN_SCENE;
  const Scene = window.TOWN_SCENE;
  const Lesson = window.TOWN_LESSON, JOBS = Lesson.JOBS, FOLK = window.TOWN_FOLK, HUNGRY = window.TOWN_HUNGRY, HEARTS = window.TOWN_HEARTS, KNACKS = window.TOWN_KNACKS, STORIES = window.TOWN_STORIES, QUIET = window.TOWN_QUIET, GIFTED = window.TOWN_GIFTS, GIFT_OF = window.TOWN_GIFT_OF, PALS = window.TOWN_PALS, ROAD = window.TOWN_ROAD;
  const $ = (id) => document.getElementById(id);
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  // ---------- What exists ----------
  const GOODS = {
    redbean: 'Red beans', strawberry: 'Strawberries', rice: 'Rice', soybean: 'Soybeans', sesame: 'Black sesame',
    ice: 'Ice block', shaved: 'Shaved ice', paste: 'Red bean paste', tteok: 'Rice cakes',
    soypowder: 'Soybean powder', sesamepowder: 'Sesame powder',
    bowl_redbean: 'Red bean bingsoo', bowl_strawberry: 'Strawberry bingsoo', bowl_injeolmi: 'Injeolmi bingsoo', bowl_sesame: 'Black sesame bingsoo'
  };
  // secs: growing time. Every plot gives 2.
  const CROPS = {
    redbean: { level: 1, secs: 10 }, strawberry: { level: 2, secs: 20 }, rice: { level: 3, secs: 25 },
    soybean: { level: 4, secs: 35 }, sesame: { level: 5, secs: 45 }
  };
  const HARVEST = 2;
  const hasIdea = (id) => !!S.ideas && S.ideas.includes(id);
  const helped = (effect) => S.ideas.some((id) => HEARTS[id] && HEARTS[id].idea.effect === effect); // has anyone's shop idea done this?
  const perPlot = () => HARVEST + (hasIdea('job:garden') ? 1 : 0);
  const BUILDINGS = {
    shop: { name: 'Rosy Bingsoo', size: [3, 3], tall: 155, verb: 'Build', text: 'Put the toppings on the ice and the bowl is ready to serve.' },
    icehouse: { name: 'Ice house', size: [2, 2], tall: 62, verb: 'Cut', text: 'Cool and dark, and always full of ice.' },
    shaver: { name: 'Ice shaver', size: [2, 2], tall: 100, verb: 'Shave', text: 'Turns a block of ice into a fluffy heap.' },
    pot: { name: 'Bean pot', size: [2, 2], tall: 66, verb: 'Simmer', text: 'Simmers red beans until they are sweet and soft.' },
    mortar: { name: 'Rice cake mortar', size: [2, 2], tall: 60, verb: 'Pound', text: 'Pounds rice into chewy rice cakes.' },
    millstone: { name: 'Millstone', size: [2, 2], tall: 64, verb: 'Grind', text: 'Grinds soybeans and sesame into powder.' }
  };
  const RECIPES = [
    { out: 'ice', at: 'icehouse', level: 1, secs: 6, needs: {} },
    { out: 'shaved', at: 'shaver', level: 1, secs: 6, needs: { ice: 1 } },
    { out: 'paste', at: 'pot', level: 1, secs: 10, needs: { redbean: 2 } },
    { out: 'tteok', at: 'mortar', level: 3, secs: 12, needs: { rice: 2 } },
    { out: 'soypowder', at: 'millstone', level: 4, secs: 14, needs: { soybean: 2 } },
    { out: 'sesamepowder', at: 'millstone', level: 5, secs: 16, needs: { sesame: 2 } },
    { out: 'bowl_redbean', at: 'shop', level: 1, secs: 5, needs: { shaved: 1, paste: 1 }, coins: 18, xp: 7 },
    { out: 'bowl_strawberry', at: 'shop', level: 2, secs: 6, needs: { shaved: 1, strawberry: 2 }, coins: 22, xp: 8 },
    { out: 'bowl_injeolmi', at: 'shop', level: 4, secs: 8, needs: { shaved: 1, tteok: 1, soypowder: 1 }, coins: 48, xp: 14 },
    { out: 'bowl_sesame', at: 'shop', level: 5, secs: 8, needs: { shaved: 1, tteok: 1, sesamepowder: 1 }, coins: 54, xp: 16 }
  ];
  // The mullebanga takes the place of the millstone: same recipes, worked by the river.
  // food: what the town eats while building it. faster: times quicker than the millstone.
  const WATERMILL = { name: 'Mullebanga', size: [2, 2], tall: 104, verb: 'Grind', text: 'The river turns the wheel, and the wheel does the grinding.', x: 14, y: 20.4,
    level: 4, cost: 150, food: { tteok: 4, bowl_redbean: 3 }, faster: 3, queue: 8 };
  const look = (o) => (o.water ? WATERMILL : BUILDINGS[o.type]);
  const recipe = (out) => RECIPES.find((r) => r.out === out);
  const QUEUE = 4;
  const queueOf = (o) => (o.water ? WATERMILL.queue : QUEUE);
  const secsAt = (o, r) => (o.water ? r.secs / WATERMILL.faster : r.secs) * (hasIdea('job:' + o.type) ? 0.75 : 1);
  // charm: each point adds 1% to what customers pay. max: how many you can own.
  const SHOP_ITEMS = [
    { type: 'plot', name: 'Garden plot', size: [1, 1], cost: 12, grow: 4, level: 1, max: 24 },
    { type: 'mortar', name: 'Rice cake mortar', size: [2, 2], cost: 70, level: 3, max: 1 },
    { type: 'millstone', name: 'Millstone', size: [2, 2], cost: 120, level: 4, max: 1 },
    { type: 'house', name: 'Neighbour’s house', size: [2, 2], cost: 90, grow: 90, level: 2, max: 4, charm: 4 },
    { type: 'flowers', name: 'Flower bed', size: [1, 1], cost: 15, level: 2, charm: 1 },
    { type: 'lantern', name: 'Lantern', size: [1, 1], cost: 20, level: 2, charm: 1 },
    { type: 'blossom', name: 'Cherry tree', size: [1, 1], cost: 35, level: 2, charm: 2 },
    { type: 'jars', name: 'Sauce jars', size: [1, 1], cost: 30, level: 3, charm: 2 },
    { type: 'bench', name: 'Bench', size: [1, 1], cost: 30, level: 3, charm: 2 },
    { type: 'pine', name: 'Pine tree', size: [1, 1], cost: 25, level: 3, charm: 1 },
    { type: 'persimmon', name: 'Persimmon tree', size: [1, 1], cost: 45, level: 4, charm: 3 },
    { type: 'pond', name: 'Lily pond', size: [2, 2], cost: 100, level: 5, charm: 6 }
  ];
  const item = (type) => SHOP_ITEMS.find((i) => i.type === type);
  const TALL = { house: 90, flowers: 24, lantern: 66, jars: 40, bench: 26, pine: 82, persimmon: 82, blossom: 80, pond: 12, plot: 10 };
  const sizeOf = (type) => (BUILDINGS[type] || item(type)).size;
  const nameOf = (type) => (BUILDINGS[type] || item(type)).name;
  const REGIONS = [
    { id: 'home', x: 7, y: 7, cost: 0, level: 1 },
    { id: 'east', x: 14, y: 7, cost: 80, level: 3 },
    { id: 'west', x: 0, y: 7, cost: 160, level: 4 },
    { id: 'north', x: 7, y: 0, cost: 280, level: 5 },
    { id: 'far-east', x: 14, y: 0, cost: 450, level: 6 },
    { id: 'far-west', x: 0, y: 0, cost: 700, level: 7 }
  ];
  const LEVELS = [0, 0, 28, 75, 160, 300, 500, 760, 1080, 1480, 2000]; // total experience needed for each level
  const FACES = [
    { id: 'junho', name: 'Junho', lines: ['Is it ready yet?!', 'Gimme gimme gimme!', 'Extra everything, please!'] },
    { id: 'jang', name: 'Jang', lines: ['Make it quick.', 'Hmph. The usual.', '...Please.'] },
    { id: 'auntie', name: 'A neighbour', lines: ['One for the road, please!'] },
    { id: 'grandpa', name: 'A neighbour', lines: ['Something nice and cold, please.'] },
    { id: 'kid', name: 'A neighbour', lines: ['Yay, bingsoo!'] }
  ];
  // A second gardener has a place once there are this many plots. One quick gardener keeps about 7 going without a pause
  // (a plot takes 2 visits, one every 2 seconds or so), so by 10 there's real work for two.
  const TWO_GARDENERS = 10;
  // Helpers. rest: seconds between jobs for 1, 2 and 3 stars. Each finished job costs WAGE coins.
  const TEAM = { level: 2, rest: [0, 8, 4.5, 2], stays: 180, gap: 60, hire: 15, more: 10, shopRooms: 1, houseRooms: 2 };
  // Trust (0 to `most`) grows slowly and can be lost. `trouble` is the chance of a hard day at no trust, less `ease`
  // for each point, but never under `least`. `slow` is how much longer jobs take: normally, while they're low, and
  // after they've been heard but not yet encouraged. New ideas come at `ideas` points, and only once every talk is done.
  const CARE = { most: 30, ideas: [14, 26], trouble: 0.55, ease: 0.016, least: 0.08, slow: [1, 2.5, 1.5], shaky: 0.35, rest: 45,
    points: { heard: 0.5, right: 2, wrong: -1, ignored: -1, lost: -2, chat: 0.5, deeper: 0.75, gift: 0.25, favorite: 0.5, back: 3 }, again: 10, away: 3, thrownOut: 6 };
  // How merciful the player has been, in S.mercy. It's never shown, so that giving isn't done for a score. Each act adds
  // or takes away points, and it fades a little every morning, so it follows habits and not just hours played.
  const MERCY = { most: 80, fade: 0.95, hire: 1, chat: 0.25, gift: 0.25, favorite: 0.5, kind: 1, harsh: -0.5, found: 2, unsought: -1, bowl: 1.5, jar: 30, jarMost: 3, openDoor: 4, thrownOut: -4, home: 4 };
  // A theft takes a share of the coins, from `least` up to `most` once mercy reaches `full`. The first is never over `first`.
  const THEFT = { from: 40, least: 0.02, most: 0.2, full: 60, first: 0.03 };
  // Helpers and each other. near: how many tiles apart still counts as working side by side (whoever has nobody that close
  // gets the nearest person). A pair grows closer by `day` for each day spent near, and `match` more if one's gift helps
  // the other's struggle; their scenes come at `scenes`. The rest is listed by how close they are (0, 1, 2): quicker work
  // for each neighbour, never more than `most`, and how likely a hard day is with the right friend near.
  const SIDE = { near: 3.6, day: 1, match: 0.5, scenes: [2, 8], quicker: [0.04, 0.09, 0.15], most: 0.3, softer: [0.75, 0.6, 0.45], sits: 0.12 };
  // Leaving. Nobody thinks of going before `days` in town, or within `gap` days of the last one. `odds` a morning, more for
  // each point of `strain` (a helper's hard days nobody helped with). They take `think` days over it. Then `go` is the
  // chance they leave: if nobody asked, or if somebody did. It's never nothing, however well they were cared for.
  const LEAVE = { days: 8, stay: 5, gap: 4, team: 3, odds: 0.06, strain: 0.05, most: 0.45, think: 2, go: [0.8, 0.45], friend: 0.7, trust: 0.8 };
  // Coming back: the chance each morning, once they've been gone a few days. After `gone` days they've settled somewhere
  // else for good, though never more than `far` people at once, so the town can't empty out.
  const BACK = { open: 0.2, thrownOut: 0.1, cared: 0.15, uncared: 0.07, gone: 12, far: 3, send: { base: 0.2, day: 0.04, gift: 0.25, close: 0.12, again: 0.08, thrownOut: -0.1, most: 0.85 } };
  const JAR = [0.01, 0.05, 0.1]; // shares of the coins offered for the jar at evening prayer
  const ASKING = { odds: 0.08, perDay: 2, from: 10, wait: 1.5 }; // hungry people who can't pay, once you've served a few
  // A day, as parts of `secs`: customers stop coming at dusk, helpers go home at night, and then it's evening prayer
  const DAY = { secs: 420, start: 0.04, dusk: 0.76, night: 0.88 };
  const WAIT = { secs: 200, extra: 40, from: 5 }; // how long a customer waits, more for each extra bowl, once you've served a few
  const BUSHES = [[4.5, 18], [10.4, 18.05], [21.6, 18]]; // along the river, big enough to hide in
  // Bought gifts; any bingsoo or rice cakes in the basket can be given too
  const GIFTS = { blanket: { name: 'Warm blanket', cost: 25 }, lantern: { name: 'Little lantern', cost: 25 }, book: { name: 'Reading book', cost: 25 }, flute: { name: 'Bamboo flute', cost: 25 }, socks: { name: 'New socks', cost: 15 } };
  const TREATS = ['tteok', 'bowl_redbean', 'bowl_strawberry', 'bowl_injeolmi', 'bowl_sesame'];
  const WAGE = 1;
  const CART_AWAY = 45; // seconds Jang is gone with a delivery

  // Eun's goals, in order. stat: a running count in S.stats. at: what the arrow points to.
  const GOALS = [
    { text: 'Tap a garden plot and plant red beans', stat: 'plant_redbean', n: 4, at: 'plot', coins: 5 },
    { text: 'Pick the red beans when they pop up', stat: 'pick_redbean', n: 4, at: 'plot', coins: 5 },
    { text: 'Simmer red bean paste in the bean pot', stat: 'make_paste', n: 1, at: 'pot', coins: 5 },
    { text: 'Get a block of ice from the ice house', stat: 'make_ice', n: 1, at: 'icehouse', coins: 5 },
    { text: 'Shave the ice in the ice shaver', stat: 'make_shaved', n: 1, at: 'shaver', coins: 5 },
    { text: 'Build a red bean bingsoo at the shop', stat: 'make_bowl_redbean', n: 1, at: 'shop', coins: 10 },
    { text: 'Serve it! Tap a customer who wants one', stat: 'serve', n: 1, at: 'guest', coins: 10 },
    { text: 'Serve 3 customers', stat: 'serve', n: 3, at: 'guest', coins: 15 },
    { text: 'Buy one more garden plot from Build', stat: 'build_plot', n: 1, at: 'build', coins: 15 },
    { text: 'Reach level 2', level: 2, coins: 15 },
    { text: 'Serve a strawberry bingsoo', stat: 'serve_bowl_strawberry', n: 1, at: 'shop', coins: 20 },
    { text: 'Teach a traveler a job and hire them', stat: 'hire', n: 1, at: 'traveler', coins: 30 },
    { text: 'Make the town pretty: put up 2 decorations', stat: 'decorate', n: 2, at: 'build', coins: 25 },
    { text: 'Reach level 3', level: 3, coins: 40 },
    { text: 'Buy the land next door', stat: 'land', n: 1, at: 'land', coins: 40 },
    { text: 'Fill Jang’s cart and send it off', stat: 'cart', n: 1, at: 'cart', coins: 30 },
    { text: 'Build the rice cake mortar', stat: 'build_mortar', n: 1, at: 'build', coins: 30 },
    { text: 'Build the millstone', stat: 'build_millstone', n: 1, at: 'build', coins: 40 },
    { text: 'Serve an injeolmi bingsoo', stat: 'serve_bowl_injeolmi', n: 1, at: 'shop', coins: 50 },
    { text: 'Welcome a neighbour: build a house', stat: 'build_house', n: 1, at: 'build', coins: 50 },
    { text: 'Serve a black sesame bingsoo', stat: 'serve_bowl_sesame', n: 1, at: 'shop', coins: 60 },
    { text: 'Build a mullebanga on the river', stat: 'mullebanga', n: 1, at: 'mill', coins: 80 },
    { text: 'Send Jang’s cart off 5 times', stat: 'cart', n: 5, at: 'cart', coins: 80 },
    { text: 'Serve 40 customers', stat: 'serve', n: 40, at: 'guest', coins: 120 },
    { text: 'Own every piece of land', stat: 'land', n: 5, at: 'land', coins: 300 }
  ];

  // ---------- Saving ----------
  const KEY = 'tnc.bingsooTown.v1';
  const now = () => Date.now();
  function fresh() {
    let id = 1;
    const o = (type, x, y, more) => Object.assign({ id: id++, type, x, y }, more);
    return {
      coins: 30, xp: 0, level: 1, goods: {}, stats: {}, goal: 0, land: ['home'], sound: true, welcomed: false,
      objs: [
        o('shop', 7, 11, { jobs: [] }), o('icehouse', 7, 7, { jobs: [] }), o('shaver', 10, 9, { jobs: [] }), o('pot', 11, 7, { jobs: [] }),
        o('plot', 12, 11), o('plot', 13, 11), o('plot', 12, 12), o('plot', 13, 12), o('plot', 12, 13), o('plot', 13, 13),
        o('blossom', 13, 7), o('flowers', 10, 13), o('flowers', 9, 10)
      ],
      nextId: 50, guests: [], cart: null, team: [], away: [], ideas: [], day: DAY.start, traveler: null, nextTraveler: 0, mercy: 0, pals: {}, far: [], days: 0, lastLeft: 0, v: 6
    };
  }
  let S;
  const isTown = (t) => !!t && Array.isArray(t.objs) && t.objs.some((o) => o.type === 'shop');
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) { S = null; }
  if (!isTown(S)) S = fresh();
  function migrate() {
    if (!S.v) { // towns from before there were helpers: one goal was added in the middle of the list
      if (S.goal >= GOALS.findIndex((g) => g.stat === 'hire')) S.goal++;
      Object.assign(S, { team: [], traveler: null, nextTraveler: 0, v: 2 });
    }
    if (S.v < 3) { // before the mullebanga: its goal went in after the sesame one
      if (S.goal >= GOALS.findIndex((g) => g.stat === 'mullebanga')) S.goal++;
      S.v = 3;
    }
    if (S.v < 4) { // before days and trust: friendship points were easier to come by
      S.team.forEach((w) => { w.bond = Math.min(w.bond || 0, 6); w.kind = Math.min(w.talked || 0, 4); w.nights = 1; delete w.gladUntil; });
      delete S.nextLow; delete S.lastLow;
      Object.assign(S, { away: [], ideas: [], day: DAY.start, v: 4 });
    }
    if (S.v < 5) { // before mercy was kept track of: a fair guess from what the player has already done
      S.mercy = S.team.concat(S.away).reduce((n, w) => n + MERCY.hire + MERCY.chat * (w.chats || 0) + MERCY.kind * (w.talked || 0) + MERCY.found * (w.found || 0) + (w.favorite ? MERCY.favorite : 0) + (w.penitent ? MERCY.home : 0), 0);
      S.v = 5;
    }
    if (S.v < 6) { // before helpers were friends with each other
      Object.assign(S, { pals: {}, far: [], days: S.team.reduce((n, w) => Math.max(n, w.nights || 0), 0), lastLeft: 0, v: 6 });
      S.away.forEach((w) => { w.thief = true; w.coming = w.nights >= (w.thrownOut ? CARE.thrownOut : CARE.away); w.nights = Math.min(w.nights, CARE.away); });
    }
  }
  migrate();
  function save() {
    S.at = now();
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ }
    Cloud.changed();
  }

  // When the game is opened as a Claude artifact, the town is also kept with the player's account, because
  // a browser may throw localStorage away there. On the website `window.claude` is missing and none of this runs.
  // Nothing is written until the account has answered, so a new town can never cover a saved one.
  const Cloud = (() => {
    const on = !!(window.claude && window.claude.use), me = Math.random().toString(36).slice(2);
    const bootAt = S.at || 0;
    let ref = null, answered = false, checking = false, dirty = false, busy = false, timer = 0, wait = 3000, hiddenAt = 0, failed = false;
    const xp = (t) => t.xp || 0, resets = (t) => t.resets || 0;
    // Is town a further along than town b? "Start over" counts as further, or an old town would come back.
    const ahead = (a, b) => resets(a) !== resets(b) ? resets(a) > resets(b) : xp(a) > xp(b);
    const level = (a, b) => resets(a) === resets(b) && xp(a) === xp(b);
    const townIn = (snap) => { const d = snap.exists && snap.data(); return d && isTown(d.town) ? { by: d.by, town: JSON.parse(JSON.stringify(d.town)) } : null; };
    function trouble(yes) { failed = yes; $('unsaved').hidden = !yes; }
    function later(ms) { if (!timer) timer = setTimeout(() => { timer = 0; push(); }, ms); }
    function push() {
      if (!answered || checking || busy || !dirty) return;
      dirty = false; busy = true;
      ref.set({ by: me, town: JSON.parse(JSON.stringify(S)) }).then(() => { wait = 3000; trouble(false); }, () => { dirty = true; wait = Math.min(30000, wait * 2); trouble(true); })
        .then(() => { busy = false; if (dirty) { if (document.hidden && !failed) push(); else later(wait); } });
    }
    function heard(snap) {
      if (snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      const c = townIn(snap);
      if (!answered) {
        answered = true; trouble(false);
        if (c && (ahead(c.town, S) || (level(c.town, S) && (c.town.at || 0) >= bootAt))) adopt(c.town);
        else if (xp(S) || c) { dirty = true; later(0); }
        opened();
      } else if (c && c.by !== me && ahead(c.town, S)) adopt(c.town); // played further on another device
    }
    function listen() {
      ref.onSnapshot(heard, () => { if (!answered) lost(); setTimeout(listen, 15000); });
    }
    async function start() {
      const slow = setTimeout(() => { if (!answered) lost(); }, 10000);
      try {
        const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
        const id = db && user && await user.id();
        if (!id) throw new Error('no account');
        ref = db.doc('data/users/' + id + '/town'); listen();
      } catch (e) { clearTimeout(slow); lost(); }
    }
    document.addEventListener('visibilitychange', () => {
      if (!answered) return;
      if (document.hidden) { hiddenAt = now(); push(); return; }
      // Back after a while: another device may have carried on, so look before saving over it
      checking = true;
      ref.get().then((snap) => { const c = townIn(snap); if (c && c.by !== me && (ahead(c.town, S) || (level(c.town, S) && c.town.at > hiddenAt))) adopt(c.town); }, () => {})
        .then(() => { checking = false; push(); });
    });
    window.addEventListener('pagehide', push);
    return { on, start, changed() { if (on) { dirty = true; if (answered) later(wait); } }, get failed() { return failed || !answered; } };
  })();
  function adopt(town) { S = town; migrate(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } showTown(); }
  function opened() { if (!$('modal').hidden && $('modal-card').querySelector('[data-finding]')) $('modal').hidden = true; if (!S.welcomed) welcome(); }
  function lost() {
    $('unsaved').hidden = false;
    if ($('modal').hidden || !$('modal-card').querySelector('[data-finding]')) return;
    openModal('<div class="art" data-finding>' + img('eun') + '</div><h2 id="modal-title">Can’t find your town yet</h2><p>Your saved town is safe, but it can’t be reached right now. If it doesn’t open in a moment, close the game and open it again. If you play now, this visit may not be saved.</p><button type="button" class="btn btn-go" data-do="play-anyway">Play anyway</button>');
  }

  const have = (g) => S.goods[g] || 0;
  const give = (g, n) => { S.goods[g] = have(g) + n; };
  const canPay = (needs) => Object.keys(needs).every((g) => have(g) >= needs[g]);
  const pay = (needs) => Object.keys(needs).forEach((g) => { S.goods[g] -= needs[g]; });
  const count = (type) => S.objs.filter((o) => o.type === type).length;
  const charm = () => S.objs.reduce((n, o) => n + ((item(o.type) || {}).charm || 0), 0);
  const priceOf = (i) => i.cost + (i.grow || 0) * S.objs.filter((o) => o.type === i.type && o.bought).length;
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const stat = (k, n) => { S.stats[k] = (S.stats[k] || 0) + (n || 1); };

  // ---------- Sound: short notes, no files ----------
  let audio, hush = false; // hush: a helper is doing this, so no sounds or flying pictures
  function sound(kind) {
    if (!S.sound || hush) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      const notes = { pop: [520], plant: [330, 390], pick: [620, 780], make: [440, 550], coin: [880, 1175], no: [200], level: [523, 659, 784, 1047], build: [392, 523, 659] }[kind] || [500];
      notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * 0.07;
        o.type = 'triangle'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
        o.connect(g).connect(audio.destination); o.start(t); o.stop(t + 0.18);
      });
    } catch (e) { /* no audio here */ }
  }

  // ---------- View ----------
  const canvas = $('town'), ctx = canvas.getContext('2d');
  const V = { w: 0, h: 0, dpr: 1, x: 0, y: 0, z: 1, tx: null, ty: null };
  function resize() {
    V.w = window.innerWidth; V.h = window.innerHeight; V.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(V.w * V.dpr); canvas.height = Math.round(V.h * V.dpr);
    clampView();
  }
  const minZoom = () => Math.max(0.34, Math.min(0.5, V.w / 1900));
  function clampView() {
    V.z = Math.max(minZoom(), Math.min(1.9, V.z));
    V.x = Math.max(-560, Math.min(560, V.x)); V.y = Math.max(20, Math.min(690, V.y));
  }
  const toWorld = (sx, sy) => [(sx - V.w / 2) / V.z + V.x, (sy - V.h / 2) / V.z + V.y];
  const toScreen = (wx, wy) => [(wx - V.x) * V.z + V.w / 2, (wy - V.y) * V.z + V.h / 2];
  const toTile = (wx, wy) => [(wx / HW + wy / HH) / 2, (wy / HH - wx / HW) / 2];
  function zoomAt(sx, sy, k) {
    const a = toWorld(sx, sy); V.z *= k; clampView();
    const b = toWorld(sx, sy); V.x += a[0] - b[0]; V.y += a[1] - b[1]; V.tx = null; clampView();
  }
  // Glide to a world point. With a panel open, move only as far as needed to keep the point in sight above it.
  // room: how much to leave below the point, for a whole vegetable patch or a customer's feet.
  function lookAt(wx, wy, panel, room) {
    let tx = wx, ty = wy;
    if (panel) {
      const [sx, sy] = toScreen(wx, wy), floor = $('sheet').getBoundingClientRect().top - 40 - (room || 0) * V.z;
      const keep = (v, a, b) => (a > b ? (a + b) / 2 : Math.max(a, Math.min(b, v)));
      tx = V.x + (sx - keep(sx, 90, V.w - 90)) / V.z; ty = V.y + (sy - keep(sy, 230, floor)) / V.z;
    }
    V.tx = tx; V.ty = ty;
    if (still) { V.x = tx; V.y = ty; V.tx = null; clampView(); }
  }
  const centre = (o) => { const s = sizeOf(o.type); return P(o.x + s[0] / 2, o.y + s[1] / 2); };

  // ---------- Little effects ----------
  let pops = [], bits = [];
  const squash = {}; // object id -> time of its last tap
  function popText(x, y, text, icon) { pops.push({ x, y, text, icon, t: 0 }); }
  function burst(x, y, colors, n) {
    if (still) return;
    for (let i = 0; i < n; i++) bits.push({ x, y, vx: (Math.random() - 0.5) * 220, vy: -90 - Math.random() * 170, t: 0, c: pick(colors), r: 3 + Math.random() * 4 });
  }
  function fly(icon, from, toEl, n) {
    if (still || hush || !toEl.animate) return;
    const b = toEl.getBoundingClientRect(), tx = b.left + b.width / 2 - 17, ty = b.top + b.height / 2 - 17;
    for (let i = 0; i < n; i++) {
      const img = new Image(); img.src = Scene.uri(icon); img.className = 'fly'; img.alt = '';
      document.body.appendChild(img);
      const x = from[0] - 17 + (Math.random() - 0.5) * 40, y = from[1] - 17 + (Math.random() - 0.5) * 30;
      img.animate([
        { transform: 'translate(' + from[0] + 'px,' + from[1] + 'px) scale(.3)' }, { transform: 'translate(' + x + 'px,' + (y - 40) + 'px) scale(1.1)', offset: 0.35 },
        { transform: 'translate(' + tx + 'px,' + ty + 'px) scale(.6)' }
      ], { duration: 650 + i * 70, easing: 'ease-in', fill: 'both' }).onfinish = () => {
        img.remove(); toEl.classList.remove('bump'); void toEl.offsetWidth; toEl.classList.add('bump');
      };
    }
  }
  let toastTimer;
  function toast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  // ---------- Rewards, levels and goals ----------
  function earn(coins, xp, at) {
    S.coins += coins; S.xp += xp;
    if (coins && at) { popText(at[0], at[1], '+' + coins, 'coin'); fly('coin', toScreen(at[0], at[1]), $('coins'), Math.min(6, 2 + Math.floor(coins / 15))); }
    while (S.level < LEVELS.length - 1 && S.xp >= LEVELS[S.level + 1]) { S.level++; levelUps.push(S.level); }
    hud();
  }
  const levelUps = [];
  function unlocksAt(level) {
    const list = [];
    Object.keys(CROPS).forEach((c) => { if (CROPS[c].level === level) list.push([GOODS[c], c]); });
    RECIPES.forEach((r) => { if (r.at === 'shop' && r.level === level) list.push([GOODS[r.out], r.out]); });
    SHOP_ITEMS.forEach((i) => { if (i.level === level) list.push([i.name, null, i.type]); });
    if (level === TEAM.level) list.push(['Travelers looking for work', 'suni']);
    if (level === 3) list.push(['Jang’s cart', 'jang']);
    const r = REGIONS.find((k) => k.level === level && k.cost);
    if (r) list.push(['New land for sale', 'star']);
    return list;
  }
  function showLevelUp(level) {
    const list = unlocksAt(level);
    openModal(
      '<div class="art">' + img('junho') + img('star') + img('eun') + '</div><h2 id="modal-title">Level ' + level + '!</h2>' +
      (list.length ? '<p>New in town:</p><ul>' + list.map((u) => '<li>' + (u[2] ? thumb(u[2]) : img(u[1])) + u[0] + '</li>').join('') + '</ul>' : '<p>The whole town is talking about your bingsoo.</p>') +
      '<button type="button" class="btn btn-go" data-do="modal-close">Hooray!</button>');
    sound('level');
    const c = toWorld(V.w / 2, V.h * 0.3); burst(c[0], c[1], ['#e84a8a', '#f6c445', '#fffdf8', '#dcc6f5', '#7cc0e4'], 60);
  }
  const goalCount = (g) => (g.level ? S.level : S.stats[g.stat] || 0);
  const goalDone = (g) => g && goalCount(g) >= (g.level || g.n);
  // A finished goal pays by itself. The goal card cheers for a moment, then shows the next one.
  let cheer = null; // { coins, until }
  function payGoal() {
    const g = GOALS[S.goal];
    if ((cheer && now() < cheer.until) || !$('modal').hidden) return;
    cheer = null;
    if (!goalDone(g)) return;
    const b = $('goal').getBoundingClientRect(), w = toWorld(b.left + 120, b.bottom + 24);
    cheer = { coins: g.coins, until: now() + 1800 };
    S.goal++; sound('coin'); earn(g.coins, 3, w); save();
  }
  function showGoal() {
    const g = GOALS[S.goal];
    if (cheer) return;
    if (!g) { toast('Every goal is done. The town is yours!'); return; }
    const at = goalPoint(g);
    if (at && at !== 'build') lookAt(at[0], at[1]);
    else if (at === 'build') openBuild();
    else toast(g.at === 'traveler' ? 'Someone will be along soon' : 'Keep serving customers to level up!');
  }
  // Where the bouncing arrow goes for the current goal
  function goalPoint(g) {
    if (!g) return null;
    if (g.at === 'build') return 'build';
    if (g.at === 'land') { const r = REGIONS.find((k) => !S.land.includes(k.id)); return r ? P(r.x + 3.5, r.y + 3.5, 50) : null; }
    if (g.at === 'traveler') return S.traveler ? P(STOP[0], STOP[1], 126) : null;
    if (g.at === 'mill') return S.objs.some((o) => o.type === 'millstone') ? P(WATERMILL.x + 1, WATERMILL.y + 1, 80) : null;
    if (g.at === 'cart') return S.cart && !S.cart.back ? P(CART[0], CART[1], 130) : null;
    if (g.at === 'guest') { const k = S.guests.find((q) => q && ready(q)); return k ? [guestPos(k)[0], guestPos(k)[1] - 128] : null; }
    if (g.at === 'plot') {
      const want = g.stat.startsWith('pick') ? S.objs.find((o) => o.type === 'plot' && ripe(o)) : S.objs.find((o) => o.type === 'plot' && !o.crop);
      if (!want) return null;
      const p = centre(want); return [p[0], p[1] - 30];
    }
    const o = S.objs.find((k) => k.type === g.at);
    if (!o) return null;
    const p = centre(o); return [p[0], p[1] - look(o).tall - (doneJobs(o).length ? 50 : 6)];
  }

  // ---------- Farming ----------
  const ripe = (o) => !!o.crop && now() >= o.t0 + CROPS[o.crop].secs * 1000;
  let brush = null; // the seed being swiped across plots
  function plant(o, crop) {
    if (o.crop) return false;
    o.crop = crop; o.t0 = now(); squash[o.id] = now(); stat('plant_' + crop); sound('plant'); after(); return true;
  }
  function harvest(o) {
    if (!ripe(o)) return false;
    const p = centre(o), crop = o.crop;
    give(crop, perPlot()); stat('pick_' + crop, perPlot()); o.crop = null; squash[o.id] = now();
    popText(p[0], p[1] - 24, '+' + perPlot(), crop); fly(crop, toScreen(p[0], p[1]), $('basket-btn'), 1);
    sound('pick'); earn(0, 1); after(); return true;
  }

  // ---------- Kitchens ----------
  const doneJobs = (o) => (o.jobs || []).filter((j) => j.end <= now());
  function cook(o, out) {
    const r = recipe(out);
    if (o.jobs.length >= queueOf(o)) { toast('The queue is full'); sound('no'); return; }
    if (!canPay(r.needs)) { sound('no'); return; }
    pay(r.needs);
    const last = o.jobs.length ? o.jobs[o.jobs.length - 1].end : 0;
    const start = Math.max(now(), last);
    o.jobs.push({ out, start, end: start + secsAt(o, r) * 1000 });
    squash[o.id] = now(); sound('make'); after();
  }
  function collect(o) {
    const done = doneJobs(o);
    if (!done.length) return false;
    const p = centre(o), y = p[1] - look(o).tall;
    const tally = {};
    done.forEach((j) => { give(j.out, 1); stat('make_' + j.out); tally[j.out] = (tally[j.out] || 0) + 1; });
    Object.keys(tally).forEach((g, i) => { popText(p[0], y - i * 26, '+' + tally[g], g); fly(g, toScreen(p[0], y), $('basket-btn'), Math.min(3, tally[g])); });
    o.jobs = o.jobs.filter((j) => !done.includes(j));
    squash[o.id] = now(); sound('pick'); earn(0, done.length); after(); return true;
  }

  // ---------- Customers ----------
  const seats = () => Math.min(5, 3 + Math.floor(count('house') / 2));
  const walkers = {}; // guest id -> where they are on the road right now
  let leaving = [];
  const seatX = (i) => 11 + i * 1.32;
  const GUEST_Y = 16.7;
  const CART = [19.2, 15.8];
  const ready = (g) => !!g.want && canPay(g.want);
  const guestPos = (g) => P(walkers[g.id] == null ? seatX(S.guests.indexOf(g)) : walkers[g.id], GUEST_Y);
  const visitor = (id) => FACES.concat(HUNGRY).find((f) => f.id === id);
  function newGuest(i) {
    const menu = RECIPES.filter((r) => r.at === 'shop' && r.level <= S.level && Object.keys(r.needs).every((n) => {
      const m = recipe(n); return !m || S.objs.some((o) => o.type === m.at);
    }));
    const first = !S.stats.guests;
    const busy = S.guests.filter((g) => g && g.want).map((g) => g.who);
    const around = FACES.filter((f) => !(f.id === 'jang' && S.level >= 3)), fresh = around.filter((f) => !busy.includes(f.id));
    const who = first ? FACES[0] : pick(fresh.length ? fresh : around); // a long queue can hold two alike
    const asked = (S.today || {}).asked || 0;
    if (S.level >= 2 && (S.stats.serve || 0) >= ASKING.from && asked < ASKING.perDay && !S.guests.some((g) => g && g.poor) && Math.random() < ASKING.odds) {
      const h = pick(HUNGRY), g = { left: WAIT.secs * ASKING.wait, id: S.nextId++, who: h.id, line: pick(h.lines), want: { [pick(menu).out]: 1 }, coins: 0, xp: 0, poor: true };
      stat('guests'); S.today = Object.assign({}, S.today, { asked: asked + 1 });
      walkers[g.id] = still ? seatX(i) : 23 + Math.random() * 3; S.guests[i] = g; return;
    }
    const want = {}; let coins = 0, xp = 0;
    const add = (r, n) => { want[r.out] = (want[r.out] || 0) + n; coins += r.coins * n; xp += r.xp * n; };
    const r = pick(menu); add(r, S.level >= 2 && Math.random() < 0.3 ? 2 : 1);
    if (S.level >= 4 && Math.random() < 0.3) { const q = pick(menu); if (q !== r) add(q, 1); }
    stat('guests');
    const many = Object.keys(want).reduce((n, b) => n + want[b], 0);
    const g = { left: (WAIT.secs + WAIT.extra * (many - 1)) * (helped('patience') ? 1.25 : 1) * (hasIdea('job:counter') ? 1.2 : 1), id: S.nextId++, who: who.id, line: first ? who.lines[0] : pick(who.lines), want, coins, xp };
    walkers[g.id] = still ? seatX(i) : 23 + Math.random() * 3;
    S.guests[i] = g;
  }
  const payFor = (g) => Math.round(g.coins * (1 + charm() / 100)) + (helped('tips') ? 3 : 0);
  function serve(i) {
    const g = S.guests[i];
    if (!g || !g.want || !ready(g)) { sound('no'); return; }
    pay(g.want);
    const p = guestPos(g);
    stat('serve'); Object.keys(g.want).forEach((b) => stat('serve_' + b, g.want[b]));
    leaving.push({ who: g.who, x: walkers[g.id] == null ? seatX(i) : walkers[g.id], bowl: Object.keys(g.want)[0], happy: now() });
    burst(p[0], p[1] - 60, ['#ff6b8f', '#f7bfd4', '#f6c445'], 14);
    S.guests[i] = { wait: now() + (helped('guests') ? 2000 : 3500) }; S.today = Object.assign({}, S.today, { fed: 1 });
    if (g.poor) { mercy('bowl'); S.today.given = 1; sound('level'); popText(p[0], p[1] - 90, '', 'heart'); toast(pick(visitor(g.who).thanks)); }
    else { sound('coin'); earn(payFor(g), g.xp, [p[0], p[1] - 90]); }
    if (!hush) closeSheet(); after();
  }
  function sendAway(i) {
    const g = S.guests[i];
    leaving.push({ who: g.who, x: walkers[g.id] == null ? seatX(i) : walkers[g.id], happy: 0 });
    S.guests[i] = { wait: now() + 8000 }; closeSheet(); after();
  }
  const phase = () => (S.day >= DAY.night ? 'night' : S.day >= DAY.dusk ? 'dusk' : 'day');
  function guestLeaves(i, hungry) {
    const g = S.guests[i]; if (sheet && sheet.name === 'guest' && sheet.arg === i) closeSheet();
    leaving.push({ who: g.who, x: walkers[g.id] == null ? seatX(i) : walkers[g.id], happy: 0 });
    S.guests[i] = { wait: now() + 14000 };
    if (hungry) { stat('lost'); S.today = Object.assign({}, S.today, { lost: 1 }); toast(visitor(g.who).name + (g.poor ? ' went on, still hungry' : ' gave up waiting')); }
  }
  function runGuests(secs) {
    let changed = false;
    const open = phase() === 'day', later = helped('guests') && phase() === 'dusk';
    S.guests.forEach((g, i) => {
      if (!g || !g.want) return;
      if (phase() === 'night') { guestLeaves(i, false); changed = true; return; }
      if ((S.stats.serve || 0) < WAIT.from || !$('modal').hidden) return;
      if (g.left == null) g.left = WAIT.secs;
      g.left -= secs; if (g.left <= 0) { guestLeaves(i, true); changed = true; }
    });
    for (let i = 0; i < seats(); i++) {
      const g = S.guests[i];
      if (!g) { S.guests[i] = { wait: now() + 400 + i * 2200 }; changed = true; }
      else if (g.wait && now() >= g.wait && (open || later)) { newGuest(i); changed = true; }
    }
    // The cart starts at level 3, once Jang isn't standing in the queue any more
    if (S.level >= 3 && !S.guests.some((g) => g && g.who === 'jang')) {
      if (!S.cart || (S.cart.back && now() >= S.cart.back)) { newCart(); changed = true; }
    }
    if (changed) save();
  }

  // ---------- Travelers and helpers ----------
  const STOP = [16.6, 18.1]; // where a traveler waits by the river
  let travelerX = null;
  const folk = (id) => FOLK.find((f) => f.id === id);
  const rooms = () => TEAM.shopRooms + TEAM.houseRooms * count('house');
  const hirePrice = () => (S.traveler && S.traveler.back ? 0 : TEAM.hire + TEAM.more * S.team.length);
  const hasStation = (job) => job === 'garden' || job === 'counter' || S.objs.some((o) => o.type === job);
  const placeFor = (job) => hasStation(job) && S.team.filter((w) => w.job === job).length < (job === 'garden' && count('plot') >= TWO_GARDENERS ? 2 : 1);
  const openJobs = (keep) => Object.keys(JOBS).filter((j) => j === keep || placeFor(j));
  const stars = (n) => '<span class="stars" role="img" aria-label="' + n + ' of 3 stars">' + '★'.repeat(n) + '<i>' + '★'.repeat(3 - n) + '</i></span>';
  function runTraveler() {
    if (S.level < TEAM.level) return;
    if (S.traveler && S.traveler.back) return; // someone who came home waits for an answer
    if (!S.traveler) {
      if (!S.nextTraveler) S.nextTraveler = now() + 2500;
      if (now() < S.nextTraveler || phase() !== 'day') return;
      const home = S.away.find((w) => w.coming);
      if (home) {
        S.traveler = { who: home.who, back: true, until: 0, learned: !placeFor(home.job) ? null : { job: home.job, stars: home.stars } };
        travelerX = still ? STOP[0] : 26; toast(folk(home.who).name + ' is back on the road by the river'); save(); return;
      }
      const free = FOLK.filter((f) => !S.team.some((w) => w.who === f.id) && !S.away.some((w) => w.who === f.id) && !S.far.some((w) => w.who === f.id)), others = free.filter((f) => f.id !== S.lastTraveler);
      if (!free.length || !openJobs().length) return;
      S.traveler = { who: pick(others.length ? others : free).id, until: now() + TEAM.stays * 1000, learned: null };
      travelerX = still ? STOP[0] : 26; save(); return;
    }
    const busy = (sheet && sheet.name === 'traveler') || !$('modal').hidden;
    if (busy || S.traveler.learned) S.traveler.until = Math.max(S.traveler.until, now() + 60000);
    else if (now() > S.traveler.until) farewell();
  }
  function farewell() {
    if (S.traveler.back) { const w = S.away.find((k) => k.who === S.traveler.who); w.coming = false; w.nights = Math.min(w.nights, CARE.away - 1); }
    leaving.push({ who: S.traveler.who, x: STOP[0], y: STOP[1], extra: 'bundle', happy: 0 });
    S.lastTraveler = S.traveler.who; S.traveler = null; S.nextTraveler = now() + TEAM.gap * 1000; save();
  }
  // Teach a job. w is a helper who already lives here, or null for the traveler by the river.
  function teach(job, w) {
    const who = w ? w.who : S.traveler.who;
    closeSheet(); openModal('');
    Lesson.start({ root: $('modal-card'), job, who, names: GOODS, sound, finish: (n) => lessonDone(job, w, n) });
    $('lesson').focus({ preventScroll: true });
  }
  function lessonDone(job, w, n) {
    const f = folk(w ? w.who : S.traveler.who);
    sound('level');
    if (w) { w.stars = w.job === job ? Math.max(w.stars, n) : n; w.job = job; delete at[w.who]; }
    else S.traveler.learned = { job, stars: n };
    after();
    const cost = hirePrice(), poor = S.coins < cost, full = S.team.length >= rooms();
    openModal('<div class="art">' + img(f.id) + '</div><h2 id="modal-title">' + f.name + ' learned it!</h2><p class="big-stars">' + stars(n) + '</p>' +
      '<p><b>' + JOBS[job].name + '</b><br>' + (n === 3 ? 'You’re a wonderful teacher.' : 'More stars mean quicker work.') + '</p>' +
      (w ? '<button type="button" class="btn btn-go" data-do="modal-close">Back to work!</button>'
        : (full ? '<p>There’s no free room yet. Build a neighbour’s house first, and ' + f.name + ' will wait for you.</p>' : poor ? '<p>You need ' + cost + ' coins for the first pay. ' + f.name + ' will wait for you.</p>' : '') +
          '<div class="row" style="justify-content:center"><button type="button" class="btn btn-go" data-do="hire"' + (poor || full ? ' disabled' : '') + '>' + (S.traveler.back ? 'Welcome home' : 'Hire for ' + coin(cost)) + '</button>' +
          (n < 3 ? '<button type="button" class="btn" data-do="again" data-id="' + job + '">Teach again</button>' : '') + '<button type="button" class="btn" data-do="modal-close">Later</button></div>'));
  }
  function hire() {
    const t = S.traveler, cost = hirePrice();
    if (!t || !t.learned || S.coins < cost || S.team.length >= rooms() || !placeFor(t.learned.job)) { sound('no'); return; }
    if (t.back) { comeHome(t); return; }
    S.coins -= cost; S.team.push({ who: t.who, job: t.learned.job, stars: t.learned.stars, nights: 0 }); if (S.team.length > 1 && !S.sawGifts) pages.push(sideBySide);
    S.traveler = null; S.nextTraveler = now() + TEAM.gap * 1000; stat('hire'); mercy('hire'); earn(0, 12);
    const f = folk(t.who), p = P(STOP[0], STOP[1]); burst(p[0], p[1] - 40, ['#ff6b8f', '#f6c445', '#fffdf8'], 24);
    openModal('<div class="art">' + img(f.id) + img('eun') + '</div><h2 id="modal-title">Welcome, ' + f.name + '!</h2><p>“' + f.thanks + '”</p><p>' + f.name + ' has a room here now. Life on the road leaves its marks, so there’ll be hard days as well as good ones.</p><button type="button" class="btn btn-go" data-do="modal-close">Welcome home!</button>');
    sound('build'); after();
  }

  // What the town is short of: orders first, then the cart, then a small stock of everything
  // What is needed and not on its way. What the player prioritized (for the mullebanga or
  // Jang's cart) comes first: `urgent` is what
  // it still takes, `saved` is the goods themselves, and `parts` is what's in the basket for making more of it.
  function shortages() {
    const left = Object.assign({}, S.goods), need = {}, urgent = {}, saved = {}, parts = {};
    let rush = false;
    S.objs.forEach((o) => { (o.jobs || []).forEach((j) => { left[j.out] = (left[j.out] || 0) + 1; }); if (o.crop) left[o.crop] = (left[o.crop] || 0) + perPlot(); });
    const want = (g, n) => {
      const use = Math.min(left[g] || 0, n); left[g] = (left[g] || 0) - use; n -= use;
      if (rush) parts[g] = (parts[g] || 0) + use;
      if (n <= 0) return;
      need[g] = (need[g] || 0) + n;
      if (rush) urgent[g] = (urgent[g] || 0) + n;
      const m = recipe(g); if (m) Object.keys(m.needs).forEach((k) => want(k, m.needs[k] * n));
    };
    const first = {}, add = (g, n) => { first[g] = (first[g] || 0) + n; };
    Object.keys(WATERMILL.food).filter(prioritized).forEach((g) => add(g, WATERMILL.food[g]));
    if (S.cart && !S.cart.back) S.cart.crates.forEach((k) => { if (k.first && !k.full) add(k.g, k.n); });
    // Set all of it aside before counting parts, as one thing may be an ingredient of another
    Object.keys(first).forEach((g) => { const use = Math.min(left[g] || 0, first[g]); left[g] = (left[g] || 0) - use; saved[g] = use; first[g] -= use; });
    rush = true; Object.keys(first).forEach((g) => want(g, first[g])); rush = false;
    S.guests.forEach((g) => { if (g && g.want) Object.keys(g.want).forEach((b) => want(b, g.want[b])); });
    if (S.cart && !S.cart.back) S.cart.crates.forEach((k) => { if (!k.full && !k.first) want(k.g, k.n); });
    RECIPES.forEach((m) => { if (m.level <= S.level && hasStation(m.at) && Object.keys(m.needs).every((k) => !recipe(k) || hasStation(recipe(k).at))) want(m.out, m.at === 'shop' ? 1 : 2); });
    Object.keys(CROPS).forEach((k) => { if (CROPS[k].level <= S.level) want(k, 4); });
    return { need, urgent, saved, parts };
  }
  const prioritized = (g) => !!(S.first && S.first[g]) && !!millPlot();
  // Can a helper use these without touching what is set aside? Making the prioritized things may use the parts.
  const spare = (list, needs, forFirst) => Object.keys(needs).every((g) => have(g) - (list.saved[g] || 0) - (forFirst ? 0 : list.parts[g] || 0) >= needs[g]);
  const at = {}; // helper -> when they can act next, and where the gardener is
  function runTeam() {
    if (!S.team.length) return;
    let list = null;
    if (phase() === 'night') return; // everyone's gone home
    S.team.forEach((w) => {
      if (w.gone || w.errand) return;
      const m = at[w.who] = at[w.who] || { next: now() + 1200 };
      if (now() < m.next || S.coins < WAGE) return;
      list = list || shortages();
      hush = true;
      const did = work(w, m, list);
      hush = false;
      if (did) { m.next = now() + TEAM.rest[w.stars] * 1000 * pace(w); m.busy = now() + 900; list = null; }
    });
  }
  // ---------- Caring for the helpers ----------
  // On a helper: low (1 = having a hard time, 2 = heard but not encouraged yet), lowAt (when today it will start),
  // gone ({ home, spot } while missing), stole (coins they took and haven't owned up to), talked (hard talks finished),
  // heardAt (the talk they've opened up about), chats (lighter things shared), kind (nice things they've said to you),
  // restless ({ days, heard } while they think about leaving), strain (hard days nobody helped with), errand (who they've
  // gone to look for), sat (a friend got to them first),
  // story (how much of their everyday story they've told), quiet (days spent together after it), gave (gift -> the night it was given),
  // bond (trust), nights (since they came), pitch ('job' or 'shop' when they have an idea to tell you), and the times
  // talkAt, and the days' marks chatted and gifted. People who were let go are in S.away, with nights since they left, `thief` if that was why,
  // `cared` if they were well looked after, `tries` at finding them and `coming` once they're on their way. S.far are the ones who won't be back.
  const mate = (who) => S.team.find((w) => w.who === who);
  const pace = (w) => (w.low && lifter(w) ? (1 + CARE.slow[w.low]) / 2 : CARE.slow[w.low || 0]) * (1 - sideHelp(w)) * (1 + CARE.shaky * Math.max(0, 1 - (w.bond || 0) / 10));
  const befriend = (w, how) => { w.bond = Math.max(0, Math.min(CARE.most, (w.bond || 0) + CARE.points[how])); };
  const mercy = (how, n) => { S.mercy = Math.max(0, Math.min(MERCY.most, (S.mercy || 0) + (n == null ? MERCY[how] : n))); };
  // Someone who isn't used to giving yet is only asked to forgive a little
  function theftSize() {
    const share = THEFT.least + (THEFT.most - THEFT.least) * Math.pow(Math.min(1, (S.mercy || 0) / THEFT.full), 1.5);
    return Math.max(1, Math.round(S.coins * (S.stats.theft ? share : Math.min(THEFT.first, share))));
  }
  const talkOf = (w) => HEARTS[w.who].talks[w.talked || 0] || HEARTS[w.who].again;
  const canTalk = (w) => (w.low || w.gone) && now() >= (w.talkAt || 0);
  const storyOf = (w) => STORIES[w.who].talks[w.story || 0];
  // A gift only builds trust if they haven't had the same one in the last `again` days; talking is what lasts
  const given = (w) => w.gave || (w.favorite ? { [HEARTS[w.who].loves]: 0 } : {});
  const newGift = (w, g) => given(w)[g] == null || (w.nights || 0) - given(w)[g] >= CARE.again;
  const moreChats = (w) => (w.chats || 0) < HEARTS[w.who].chats.length;
  const knows = (w) => (w.chats || 0) > 1 || w.favorite; // the second chat gives away their favorite gift
  // ---------- The helpers and each other ----------
  // S.pals holds a record for each pair: n (how close they've grown) and seen (scenes you've listened in on, which is
  // also how close they are: 0 getting to know each other, 1 friends, 2 like family).
  const CLOSE = ['Getting to know each other', 'Friends', 'Like family'];
  const order = (who) => FOLK.findIndex((f) => f.id === who);
  const pairOf = (a, b) => (order(a) < order(b) ? a + '+' + b : b + '+' + a);
  const pal = (a, b) => S.pals[pairOf(a, b)] || { n: 0, seen: 0 };
  const close = (a, b) => pal(a, b).seen;
  const lifts = (a, b) => GIFTED[GIFT_OF[a]].lifts === GIFT_OF[b]; // does a's gift help with b's struggle?
  const grow = (a, b, n) => { const k = pairOf(a, b), p = S.pals[k] = S.pals[k] || { n: 0, seen: 0 }; p.n = Math.min(SIDE.scenes[1], p.n + n); };
  const scene = (a, b) => { const p = pal(a, b); return p.seen < SIDE.scenes.length && p.n >= SIDE.scenes[p.seen]; };
  const about = (w) => !w.gone && !w.errand;
  // Where someone works, in tiles. While a building is being moved, this is where it would be.
  function workplace(w) {
    if (w.job === 'garden') { const l = S.objs.filter((o) => o.type === 'plot'); return l.length ? [l.reduce((n, o) => n + o.x + 0.5, 0) / l.length, l.reduce((n, o) => n + o.y + 0.5, 0) / l.length] : [12, 11]; }
    const o = S.objs.find((k) => k.type === (w.job === 'counter' ? 'shop' : w.job)); if (!o) return [9, 9];
    const p = ghost && ghost.moving === o ? ghost : o, s = sizeOf(o.type), b = w.job === 'counter' ? [3.4, 3.4] : [s[0] / 2, s[1] / 2];
    return [p.x + b[0], p.y + b[1]];
  }
  function sideBy(w) { // everyone who works beside them, closest friends first
    const all = S.team.filter((k) => k !== w), here = workplace(w), far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const nearest = (k, p) => S.team.filter((q) => q !== k).map((q) => [far(p, workplace(q)), q]).sort((a, b) => a[0] - b[0])[0];
    const mine = all.length ? nearest(w, here) : null;
    return all.filter((k) => { const p = workplace(k); return far(here, p) <= SIDE.near || (mine[0] > SIDE.near && mine[1] === k) || nearest(k, p)[1] === w && nearest(k, p)[0] > SIDE.near; })
      .sort((a, b) => close(w.who, b.who) - close(w.who, a.who));
  }
  const sideHelp = (w) => Math.min(SIDE.most, sideBy(w).filter((k) => about(k) && !k.low).reduce((n, k) => n + SIDE.quicker[close(w.who, k.who)], 0));
  // The friend beside them whose gift is what they need, if there is one and they're not struggling themselves
  const lifter = (w) => sideBy(w).find((k) => about(k) && !k.low && lifts(k.who, w.who));
  function sitTogether(secs) { // the right friend may get there before you do
    const w = S.team.find((k) => k.low === 1 && !k.stole && about(k) && k.lowSat !== S.days); if (!w) return;
    const f = lifter(w); if (!f || !close(f.who, w.who) || Math.random() > SIDE.sits * secs / 10) return;
    w.lowSat = S.days; w.low = 2; w.sat = true; grow(f.who, w.who, SIDE.match);
    toast(folk(f.who).name + ' went and sat with ' + folk(w.who).name + ' for a while'); save();
  }
  // A day spent side by side. Returns a word about one pair who have something new between them.
  function growCloser() {
    const told = [];
    S.team.forEach((a, i) => { const by = sideBy(a); S.team.slice(i + 1).forEach((b) => {
      if (!by.includes(b) || !about(a) || !about(b)) return;
      const was = scene(a.who, b.who); grow(a.who, b.who, SIDE.day + (lifts(a.who, b.who) || lifts(b.who, a.who) ? SIDE.match : 0));
      if (!was && scene(a.who, b.who)) told.push(folk(a.who).name + ' and ' + folk(b.who).name + (close(a.who, b.who) ? ' were still talking when the lamps went out.' : ' have been talking over their work.'));
    }); });
    return told.length ? [pick(told)] : [];
  }
  const scenesOf = (w) => S.team.filter((k) => k !== w && about(k) && about(w) && scene(w.who, k.who));
  function listenIn(key) {
    const [a, b] = key.split('+'), p = S.pals[key]; if (!p || !scene(a, b)) { sound('no'); return; }
    const lines = PALS[key][p.seen]; p.seen++; closeSheet(); sound('level'); after();
    const n = [folk(a).name, folk(b).name];
    openModal('<div class="art">' + img(a) + img(b) + '</div><h2 id="modal-title" class="lesson-title">' + n[0] + ' and ' + n[1] + '</h2><div class="scene">' +
      lines.map((t, i) => (t ? '<p class="speech' + (i % 2 ? ' other' : '') + '"><b>' + n[i % 2] + '</b>' + quote(t) + '</p>' : '')).join('') + '</div>' +
      gained(p.seen > 1 ? 'They’re like family now.' : 'They’re friends now. Work goes easier side by side.') + DONE + 'Leave them to it</button>');
  }
  const sign = (who) => { const g = GIFT_OF[who]; return '<span class="gift-sign">' + img(g) + GIFTED[g].name + '</span>'; };
  const circle = () => '<div class="circle">' + ['love', 'faith', 'hope'].map((g) => '<div>' + img(g) + '<p><b>' + GIFTED[g].name + ' ' + GIFTED[g].helps + ' ' + GIFTED[g].lifts + '’s hard days.</b> ' + GIFTED[g].about + ' ' + GIFTED[g].struggle + '</p></div>').join('') + '</div>';
  function sideBySide() {
    S.sawGifts = true; save();
    openModal('<h2 id="modal-title" class="lesson-title">Side by side</h2><p>Your helpers aren’t only here for you. They have each other. People who work close together become friends, and friends make each other’s work lighter.</p><p>Each of them brings a gift, and each of them has a struggle that somebody else’s gift can help with:</p>' + circle() +
      '<p>So it matters who works next to whom. Move a building, or teach someone a new job, to bring them together.</p>' + DONE + 'I see</button>');
  }
  // ---------- Leaving, and being looked for ----------
  const worry = (w, n) => { w.strain = Math.max(0, (w.strain || 0) + n); };
  // Someone is deciding whether to go. Returns news for the morning, and may show a goodbye.
  function comings() {
    const news = [];
    S.team.filter((w) => w.errand).forEach((w) => news.push(errandDone(w)));
    S.away.slice().forEach((w) => {
      if (w.coming || (S.traveler && S.traveler.who === w.who)) return;
      const odds = w.thief ? (w.thrownOut ? BACK.thrownOut : BACK.open) : w.cared ? BACK.cared : BACK.uncared;
      if (w.nights >= (w.thrownOut ? CARE.thrownOut : CARE.away) && Math.random() < odds) w.coming = true;
      else if (w.nights >= BACK.gone && S.far.length < BACK.far) {
        S.away = S.away.filter((k) => k !== w); const wrote = !w.thrownOut && (w.bond || 0) >= 8 && Math.random() < 0.7;
        S.far.push({ who: w.who, wrote, bond: w.bond || 0 });
        if (wrote) pages.push(() => letter(w.who)); else news.push('It’s been a long while now, and nobody on the road has seen ' + folk(w.who).name + '. You may never hear. What you gave still happened.');
      }
    });
    const w = S.team.find((k) => k.restless);
    if (w && !w.gone && !w.stole) {
      w.restless.days++;
      if (w.restless.days >= LEAVE.think) {
        const heard = w.restless.heard, f = sideBy(w).find((k) => close(k.who, w.who));
        const odds = LEAVE.go[heard ? 1 : 0] * (f ? LEAVE.friend : 1) * ((w.bond || 0) >= CARE.ideas[1] - 6 ? LEAVE.trust : 1);
        S.lastLeft = S.days;
        if (Math.random() < odds) goes(w, heard);
        else { w.restless = null; w.strain = 0; if (heard) befriend(w, 'right'); news.push(ROAD[w.who].stays); }
      }
    } else if (!w && S.days >= LEAVE.days && S.days - (S.lastLeft || 0) >= LEAVE.gap && S.team.length >= LEAVE.team) {
      const k = S.team.filter((q) => about(q) && !q.low && !q.stole && !q.pitch && (q.nights || 0) >= LEAVE.stay).sort((a, b) => (b.strain || 0) - (a.strain || 0) || Math.random() - 0.5)
        .find((q) => Math.random() < Math.min(LEAVE.most, LEAVE.odds + LEAVE.strain * (q.strain || 0)));
      if (k) { k.restless = { days: 0, heard: false }; k.talkAt = 0; news.push(ROAD[k.who].sign); }
    }
    return news;
  }
  function goes(w, heard) {
    const name = folk(w.who).name, cared = heard && (w.strain || 0) < 4;
    const missed = S.team.filter((k) => k !== w && close(k.who, w.who)).map((k) => folk(k.who).name);
    S.team = S.team.filter((k) => k !== w); delete at[w.who];
    S.away.push(Object.assign(w, { nights: 0, thief: false, thrownOut: false, took: 0, low: 0, lowAt: 0, restless: null, strain: 0, pitch: null, cared, tries: 0, coming: false }));
    leaving.push({ who: w.who, x: STOP[0], y: STOP[1], extra: 'bundle', happy: 0 });
    pages.push(() => openModal('<div class="art">' + img(w.who) + '</div><h2 id="modal-title" class="lesson-title">' + name + ' has gone</h2><p>There’s a note on the table.</p>' + says(ROAD[w.who].bye) +
      '<p>' + (cared ? 'You did right by ' + name + ', and ' + name + ' still had to go. Sometimes both are true.' : heard ? 'You asked, and you listened. There had been a lot of hard days before that.' : 'Nobody had asked. It’s an easy thing to miss, and a hard one to look back on.') + '</p>' +
      (missed.length ? '<p>' + missed.join(' and ') + (missed.length > 1 ? ' are' : ' is') + ' very quiet today.</p>' : '') + '<p>The door’s open. A friend could go and look, when you’re ready.</p>' + DONE + 'Go well, ' + name + '</button>'));
  }
  function letter(who) {
    openModal('<div class="art">' + img(who) + img('heart') + '</div><h2 id="modal-title" class="lesson-title">A letter from ' + folk(who).name + '</h2>' + says(ROAD[who].letter) + '<p>' + folk(who).name + ' has made a home somewhere else. You were part of the way there.</p>' + DONE + 'Keep it somewhere safe</button>');
  }
  // Ask someone who's thinking of leaving. As with the other talks, the first reply is the one that helps.
  const STAY = [
    ['I’d love it if you stayed. And if you have to go, you’ll go with our love.', 'You’re not going to talk me out of it? ... Huh. That makes it harder to go, you know. Let me sleep on it.'],
    ['After everything we’ve done for you?', 'I know what you’ve done. I count it every night. That’s part of what’s so heavy.'],
    ['Go on, then. You won’t get far.', 'I’ve heard that one before. I got quite far, that time.']
  ];
  function askWhy(w) {
    if (!w.restless || w.restless.heard || now() < (w.talkAt || 0)) { sound('no'); return; }
    sound('pop'); talkModal(w, folk(w.who).name, says(ROAD[w.who].say), choices(w, 'stay', STAY));
  }
  function stayReply(w, i) {
    if (!w.restless) return;
    if (i) { worry(w, 1); notYet(w, says(STAY[i][1])); return; }
    w.restless.heard = true; befriend(w, 'heard'); mercy('kind'); sound('level'); after();
    talkModal(w, folk(w.who).name, says(STAY[0][1]) + '<p>It’s ' + folk(w.who).name + '’s choice now. You’ve done your part.</p>', DONE + 'Whatever you choose</button>');
  }
  // Send a helper to look for somebody who left. They're out until morning.
  const canSend = (w) => about(w) && !w.low && !w.stole && !w.restless;
  const reach = (from, w) => { const k = BACK.send; return Math.max(0.05, Math.min(k.most, k.base + k.day * Math.min(5, w.nights) + (lifts(from, w.who) ? k.gift : 0) + k.close * close(from, w.who) + k.again * (w.tries || 0) + (w.thrownOut ? k.thrownOut : 0))); };
  function send(who, to) {
    const w = mate(who), a = S.away.find((k) => k.who === to);
    if (!w || !a || !canSend(w) || a.coming || S.team.some((k) => k.errand) || phase() !== 'day') { sound('no'); return; }
    w.errand = to; delete at[who]; closeSheet(); sound('pop'); toast(folk(who).name + ' has gone to look for ' + folk(to).name);
    leaving.push({ who, x: STOP[0], y: STOP[1], extra: 'bundle', happy: 0 }); after();
  }
  function errandDone(w) {
    const a = S.away.find((k) => k.who === w.errand), n = folk(w.who).name; w.errand = null;
    if (!a) return n + ' is back from the road.';
    const m = folk(a.who).name, odds = reach(w.who, a), right = lifts(w.who, a.who); grow(w.who, a.who, 2);
    if (Math.random() < odds) { a.coming = true; mercy('found'); return n + ' found ' + m + ', and they talked until it got light. ' + (right ? n + ' knew just what to say. ' : '') + 'They walked home together.'; }
    a.tries = (a.tries || 0) + 1;
    return pick([n + ' found ' + m + ' and they shared some rice. ' + m + ' isn’t ready. But ' + m + ' asked how you were.', n + ' looked all night and only found a cold campfire. ' + n + ' left some rice cakes by it, in case.', n + ' found ' + m + ', and it didn’t go well. ' + n + ' told ' + m + ' that the door’s open, and came home.']);
  }
  const calm = () => $('modal').hidden && !ghost && !(sheet && sheet.name === 'seeds');
  function runCare() {
    if (phase() === 'night' || !calm()) return;
    const w = S.team.find((k) => k.lowAt && S.day >= k.lowAt);
    if (w) { w.lowAt = 0; w.low = w.low || 1; w.talkAt = 0; toast('Something is weighing on ' + folk(w.who).name); save(); }
    sitTogether(0.2);
  }
  // Each morning decides who will struggle today. The more someone trusts you, the rarer it gets, but it never stops.
  function planDay() {
    const mix = S.team.filter((w) => (w.nights || 0) > 1 && !w.low && !w.gone && !w.restless).sort(() => Math.random() - 0.5);
    let left = S.team.length > 2 ? 2 : 1; const news = [];
    mix.forEach((w) => {
      const h = HEARTS[w.who].hard, odds = Math.max(CARE.least, CARE.trouble - CARE.ease * (w.bond || 0)) * (helped('peace') ? 0.7 : 1), f = lifter(w);
      if (!left || Math.random() > odds * (f ? SIDE.softer[close(f.who, w.who)] : 1)) return;
      left--;
      if (h && h.missing && Math.random() < 0.55) {
        w.gone = { home: pick(h.places) === 'home', spot: Math.floor(Math.random() * BUSHES.length) }; w.talkAt = 0; news.push(h.gone);
      } else if (h && h.steals && !S.team.some((k) => k.stole) && S.coins >= THEFT.from && !(w.bond >= 20) && Math.random() < (w.penitent ? 0.08 : 0.45)) {
        w.stole = theftSize(); stat('theft'); S.coins -= w.stole; w.low = 1; w.talkAt = 0; news.push(h.took + ' ' + w.stole + (w.stole === 1 ? ' coin is' : ' coins are') + ' gone.');
      } else w.lowAt = 0.1 + Math.random() * 0.45;
    });
    const ready = S.team.find((w) => !w.pitch && !w.gone && !w.low && !w.restless && (w.talked || 0) >= HEARTS[w.who].talks.length &&
      ((w.bond >= CARE.ideas[0] && !w.ideas && !hasIdea('job:' + w.job)) || (w.bond >= CARE.ideas[1] && w.ideas < 2 && !hasIdea(w.who))));
    if (ready) { ready.pitch = ready.ideas || hasIdea('job:' + ready.job) ? 'shop' : 'job'; ready.lowAt = 0; news.push(folk(ready.who).name + ' has something to show you.'); }
    return news;
  }
  function mood(w) {
    if (w.errand) return 'Gone to look for ' + folk(w.errand).name;
    if (w.gone) return w.gone.home ? 'Hasn’t come out today' : 'Missing today';
    if (w.stole) return 'Can’t look you in the eye';
    if (w.low === 1) return 'Having a hard time';
    if (w.low) return 'A little lighter, but still down';
    if (w.restless) return w.restless.heard ? 'Making up their mind' : 'Thinking about leaving';
    if (w.pitch) return 'Has something to show you';
    return (w.bond || 0) < 6 ? 'Still getting used to things' : (w.bond < 16 ? 'Doing all right' : 'At home here');
  }
  // Where along the hearts someone's ideas come. If another helper already had the idea for this job, only the shop one is left.
  const ideaMarks = (w) => [{ trust: CARE.ideas[0], had: !!w.ideas, skip: w.skipped || (!w.ideas && w.pitch !== 'job' && hasIdea('job:' + w.job)) }, { trust: CARE.ideas[1], had: hasIdea(w.who) }].filter((m) => !m.skip);
  function ideaHint(w) {
    const next = ideaMarks(w).find((m) => !m.had), name = folk(w.who).name;
    if (!next || w.pitch || w.low || w.gone) return '';
    return '<p class="hint">' + ((w.bond || 0) < next.trust ? 'The next light on the hearts is where ' + name + ' may have a new idea for the shop.'
      : (w.talked || 0) < HEARTS[w.who].talks.length ? name + ' trusts you enough to share an idea, but has more to get off their chest first. Be there on the next hard day.'
        : name + ' has an idea brewing. Give it until morning.') + '</p>';
  }
  const hearts = (w) => {
    const each = CARE.most / 5, n = Math.floor((w.bond || 0) / each), part = ((w.bond || 0) % each) / each * 100;
    const marks = ideaMarks(w), had = marks.filter((m) => m.had).length;
    return '<span class="hearts" role="img" aria-label="Friendship ' + n + ' of 5 hearts. ' + (had ? 'Ideas shared: ' + had + '. ' : '') + (had < marks.length ? 'Ideas still to come: ' + (marks.length - had) : '') + '">' +
      marks.map((m) => '<span class="mark' + (m.had ? ' had' : '') + '" style="left:' + m.trust / CARE.most * 100 + '%">' + img('idea') + '</span>').join('') + [0, 1, 2, 3, 4].map((i) => '<i style="--full:' + (i < n ? 100 : i === n ? part : 0) + '%">♥</i>').join('') + '</span>';
  };
  const face = (w) => img(w.low || w.gone ? w.who + '_low' : w.who);
  function talkModal(w, title, body, buttons) {
    openModal('<div class="art">' + face(w) + '</div><h2 id="modal-title" class="lesson-title">' + title + '</h2>' + body + '<div class="says">' + buttons + '</div>');
  }
  const quote = (text) => '“' + text.replace(/“/g, '‘').replace(/”/g, '’') + '”';
  const says = (text) => '<p class="speech">' + quote(text) + '</p>';
  const gained = (text) => '<p class="gained">' + img('heart') + text + '</p>';
  const DONE = '<button type="button" class="btn btn-go" data-do="modal-close">';
  // The replies, in a mixed order, so the kindest isn't always in the same place
  const choices = (w, act, replies) => replies.map((r, i) => i).sort(() => Math.random() - 0.5).map((i) => '<button type="button" class="btn" data-do="' + act + '" data-id="' + w.who + ':' + i + '">' + replies[i][0] + '</button>').join('');
  // The next nice thing they've been wanting to say, kept on their page
  function kindWord(w) {
    const line = HEARTS[w.who].kind[w.kind || 0]; if (!line) return '';
    w.kind = (w.kind || 0) + 1; return '<p class="gained">' + img('heart') + 'Later, ' + folk(w.who).name + ' tells you:</p>' + says(line);
  }
  function talk(w) {
    if (!canTalk(w)) { sound('no'); return; }
    const name = folk(w.who).name; sound('pop');
    if (w.stole) { const t = HEARTS[w.who].hard.caught; talkModal(w, name, says(t.say), choices(w, 'judge', t.replies)); return; }
    const t = talkOf(w), first = w.low === 1 || w.sat; w.sat = false;
    // Being listened to helps by itself, whatever is said next
    if (first) { w.heardAt = Math.max(w.heardAt || 0, w.talked || 0); befriend(w, 'heard'); }
    w.low = 2; after();
    talkModal(w, name, says(t.say), choices(w, 'reply', t.replies));
  }
  function notYet(w, answer) {
    befriend(w, 'wrong'); worry(w, 1); mercy('harsh'); w.talkAt = now() + CARE.rest * 1000; sound('pop'); after();
    talkModal(w, folk(w.who).name, answer + '<p>That didn’t help. Give it a little time, then try again.</p>', DONE + 'All right</button>');
  }
  function reply(w, i) {
    const t = talkOf(w), answer = says(t.replies[i][1]);
    if (i) { notYet(w, answer); return; }
    befriend(w, 'right'); worry(w, -2); mercy('kind'); w.low = 0; w.talked = Math.min(HEARTS[w.who].talks.length, (w.talked || 0) + 1);
    const more = kindWord(w);
    sound('level'); after(); warm(w);
    talkModal(w, folk(w.who).name, answer + more, DONE + 'I’m here anytime</button>');
  }
  // Missing: found in the bushes, or behind their door
  function finding(w) {
    if (!canTalk(w)) { toast(folk(w.who).name + ' needs a little more time'); sound('no'); return; }
    const list = HEARTS[w.who].hard.found, t = list[(w.found || 0) % list.length];
    closeSheet(); sound('pop'); talkModal(w, w.gone.home ? folk(w.who).name + '’s door' : 'You found ' + folk(w.who).name, says(t.say), choices(w, 'found', t.replies));
  }
  function foundReply(w, i) {
    const list = HEARTS[w.who].hard.found, t = list[(w.found || 0) % list.length], answer = says(t.replies[i][1]);
    if (i) { notYet(w, answer); return; }
    w.gone = null; w.found = (w.found || 0) + 1; w.opened = true; befriend(w, 'right'); worry(w, -1); mercy('found'); sound('level'); after();
    talkModal(w, folk(w.who).name, answer, DONE + 'Take your time</button>');
  }
  // Stole from the box: 0 lets them go with the door open, 1 throws them out, 2 looks away
  function judge(w, i) {
    const answer = says(HEARTS[w.who].hard.caught.replies[i][1]), name = folk(w.who).name; sound('pop');
    if (i === 2) { befriend(w, 'wrong'); w.stole = 0; w.low = 2; w.talkAt = now() + CARE.rest * 1000; after(); talkModal(w, name, answer, DONE + 'Hmm</button>'); return; }
    mercy(i ? 'thrownOut' : 'openDoor'); S.team = S.team.filter((k) => k !== w); delete at[w.who];
    S.away.push(Object.assign(w, { nights: 0, thrownOut: i === 1, took: w.stole, stole: 0, low: 0, lowAt: 0, pitch: null, restless: null, strain: 0, thief: true, tries: 0, coming: false, opened: true })); S.lastLeft = S.days;
    leaving.push({ who: w.who, x: STOP[0], y: STOP[1], extra: 'bundle', happy: 0 });
    closeSheet(); after();
    openModal('<div class="art">' + img(w.who + '_low') + '</div><h2 id="modal-title" class="lesson-title">' + name + ' goes</h2>' + answer + '<p>' + (i ? 'It’s very quiet in the shop afterwards.' : 'You’ll be keeping an ear out for how ' + name + ' gets on.') + '</p><div class="says">' + DONE + 'Goodbye for now</button></div>');
  }
  function comeHome(t) {
    const w = S.away.find((k) => k.who === t.who), name = folk(w.who).name, back = w.took || 0;
    S.away = S.away.filter((k) => k !== w); S.coins += back;
    Object.assign(w, { job: t.learned.job, stars: t.learned.stars, nights: 0, took: 0, penitent: w.penitent || !!w.thief, talkAt: 0, gave: {}, coming: false, restless: null, strain: 0, chatted: false, gifted: false }); befriend(w, 'back'); mercy('home'); S.team.push(w);
    S.traveler = null; S.nextTraveler = now() + TEAM.gap * 1000;
    const more = kindWord(w); closeSheet(); sound('build'); after();
    openModal('<div class="art">' + img(w.who) + img('eun') + '</div><h2 id="modal-title">Welcome home, ' + name + '!</h2><p>The old room’s just as it was. ' + (w.thief ? 'Eun will look after the coin box from now on, and everyone’s easier with that, ' + name + ' most of all.' : 'Somebody’s kept it swept.') + '</p>' + more + DONE + 'Supper’s ready</button>');
  }
  // Once a day: first the few things they share about themselves, then their story, a bit at a time, then just good company
  function chat(w) {
    if (w.low || w.gone || w.errand || w.chatted) { sound('no'); return; }
    const name = folk(w.who).name, t = storyOf(w), title = 'You sat down with ' + name; sound('pop');
    if (moreChats(w)) { const line = HEARTS[w.who].chats[w.chats || 0]; w.chats = (w.chats || 0) + 1; sat(w, 'chat'); talkModal(w, title, '<p>' + line + '</p>', DONE + 'Good talk</button>'); return; }
    if (t) { talkModal(w, title, says(t[0]), choices(w, 'answer', t.slice(1))); return; }
    const n = w.quiet || 0; w.quiet = n + 1; sat(w, 'chat');
    talkModal(w, title, '<p>' + QUIET[(n + FOLK.findIndex((f) => f.id === w.who)) % QUIET.length].replace(/{name}/g, name) + '</p>', DONE + 'Good company</button>');
  }
  function sat(w, how) { w.chatted = true; befriend(w, how); mercy('chat'); after(); warm(w); }
  function answerChat(w, i) {
    const t = storyOf(w); if (!t || w.chatted) return;
    w.story = (w.story || 0) + 1; sat(w, i ? 'chat' : 'deeper'); sound('level');
    talkModal(w, folk(w.who).name, says(t[i + 1][1]), DONE + (storyOf(w) ? 'Tell me more tomorrow' : 'I’m so glad you told me') + '</button>');
  }
  function gift(w, g) {
    const bought = GIFTS[g], name = folk(w.who).name, best = HEARTS[w.who].loves === g, knew = knows(w), counts = newGift(w, g);
    if (w.gifted || w.gone || w.errand || w.stole || (bought ? S.coins < bought.cost : !have(g))) { sound('no'); return; }
    if (bought) S.coins -= bought.cost; else S.goods[g]--;
    w.gifted = true; if (counts) { befriend(w, best ? 'favorite' : 'gift'); mercy(best ? 'favorite' : 'gift'); w.gave = Object.assign({}, given(w), { [g]: w.nights || 0 }); }
    if (best) w.favorite = true;
    const was = w.low; if (was) w.low = 2;
    sound('level'); after(); warm(w);
    openModal('<div class="art">' + img(w.who) + img(g) + '</div><h2 id="modal-title" class="lesson-title">' + (best && counts ? name + ' loves it!' : name + ' says thank you') + '</h2>' +
      '<p>' + (!counts ? 'It’s kind of you, though ' + name + ' still has the last one. Your company would mean more.' : best ? knew ? 'You remembered. That means more than the gift.' : 'How did you know? It’s ' + name + '’s favorite.' : 'It’s nice to be thought of.') + (was ? ' It doesn’t fix things, but it’s easier to talk now.' : '') + '</p>' + DONE + 'You’re welcome</button>');
  }
  function warm(w) { const m = at[w.who], p = m && m.px != null ? P(m.px, m.py) : null; if (p) { burst(p[0], p[1] - 50, ['#ff6b8f', '#ffd1dc', '#fffdf8'], 16); popText(p[0], p[1] - 70, '', 'heart'); } }
  // Ideas from people who trust you: a better way to do their job first, and one day something new for the shop
  const ideaOf = (w) => (w.pitch === 'job' ? KNACKS[w.job] : HEARTS[w.who].idea);
  const ideaName = (id) => (id.startsWith('job:') ? KNACKS[id.slice(4)].name : HEARTS[id].idea.name);
  function pitch(w) { const k = ideaOf(w); sound('pop'); talkModal(w, folk(w.who).name + ' has an idea', says(k.say), '<button type="button" class="btn btn-go" data-do="try-idea" data-id="' + w.who + '">Let’s do it!</button>' + '<button type="button" class="btn" data-do="modal-close">Let me think about it</button>'); }
  function tryIdea(w) {
    if (!w.pitch) return;
    const id = w.pitch === 'job' ? 'job:' + w.job : w.who, name = ideaName(id);
    if (!hasIdea(id)) S.ideas.push(id);
    if (w.pitch === 'shop' && !w.ideas) w.skipped = true; // never had one for the job
    w.ideas = w.pitch === 'job' ? 1 : 2; w.pitch = null; sound('build'); after(); warm(w);
    openModal('<div class="art">' + img(w.who) + img('heart') + '</div><h2 id="modal-title" class="lesson-title">' + name + '</h2><p>You’d never have thought of it. ' + folk(w.who).name + ' did, by being here every day.</p>' + DONE + 'Thank you, ' + folk(w.who).name + '</button>');
  }

  // ---------- The day, and evening prayer ----------
  let evening = false; // the prayer is open; closing it brings the morning
  function runDay(secs) {
    if (!$('modal').hidden) return;
    S.day = Math.min(1, S.day + secs / DAY.secs);
    if (S.day >= 1 && !sheet && !ghost && !levelUps.length) vespers();
  }
  function intentions() {
    const list = S.team.map((w) => ((w.heardAt != null || w.opened) ? HEARTS[w.who].pray : 'For ' + folk(w.who).name));
    S.away.forEach((w) => list.unshift('For ' + folk(w.who).name + ', out on the road tonight'));
    if (S.far.length) list.push('For ' + S.far.map((w) => folk(w.who).name).join(' and ') + ', wherever the road has led');
    const today = S.today || {};
    if (today.asked) list.unshift('For the hungry ones who came to our window with nothing');
    if (today.lost) list.unshift('For the people who left hungry today');
    if (today.fed) list.unshift('In thanks for everyone we fed today');
    return list.concat('For everyone with nowhere to sleep tonight', 'For patience, and for each other');
  }
  function vespers() {
    evening = true;
    const news = S.away.filter((w) => !w.coming).map((w) => (w.thief ? HEARTS[w.who].hard.signs[w.nights] : ROAD[w.who].news[[1, 4].indexOf(w.nights)])).filter(Boolean);
    openModal('<h2 id="modal-title">Evening prayer</h2><p>The shop is shut and the bowls are washed.' + (S.team.length ? ' Everybody squeezes in around the table.' : '') + ' Who and what shall we pray for?</p>' +
      news.map((n) => '<p class="news">' + n + '</p>').join('') +
      '<div class="intentions">' + intentions().map((k) => '<button type="button" class="btn" data-do="intend" aria-pressed="false">' + k + '</button>').join('') + '</div>' +
      '<label class="own">Your own intention<input id="own-prayer" type="text" maxlength="160" autocomplete="off"></label><p class="hint">What you write here isn’t saved or sent anywhere.</p>' + jar() +
      '<div class="says"><button type="button" class="btn btn-go" data-do="pray">Let us pray</button><button type="button" class="btn" data-do="modal-close">Not tonight</button></div>');
    $('modal-card').scrollTop = 0; sound('pop');
  }
  // The jar for anyone in need. What counts is how much of what you have you give, so small gifts from small towns count.
  function jar() {
    const sums = [...new Set(JAR.map((k) => Math.ceil(S.coins * k)))].filter(Boolean);
    return !sums.length || (S.today || {}).jar ? '' : '<p class="jar-text">There’s a jar by the door for anyone in need. Put something in tonight?</p><div class="jar">' + sums.map((n) => '<button type="button" class="btn" data-do="jar" data-id="' + n + '" aria-pressed="false">' + coin(n) + '</button>').join('') + '</div>';
  }
  function giveJar() {
    const b = $('modal-card').querySelector('[data-do=jar][aria-pressed=true]'), n = b ? Math.min(S.coins, +b.dataset.id) : 0; if (!n) return;
    mercy('jar', Math.min(MERCY.jarMost, MERCY.jar * n / S.coins)); S.coins -= n; S.today = Object.assign({}, S.today, { jar: n }); after();
  }
  function pray() {
    giveJar();
    const list = [...$('modal-card').querySelectorAll('[data-do=intend][aria-pressed=true]')].map((e) => e.textContent), own = $('own-prayer').value.trim(); if (own) list.push(own);
    openModal('<h2 id="modal-title">Let us pray</h2><div id="prayers"></div><p class="answer">Lord, hear our prayer.</p><p>Stay with us through the night, and bring us all to the morning.</p><div class="says">' + DONE + 'Amen</button></div>');
    (list.length ? list : ['For all that we can’t put into words']).forEach((k) => { const e = document.createElement('p'); e.textContent = k; $('prayers').append(e); });
  }
  function morning() {
    S.team.forEach((w) => {
      if (w.gone) { befriend(w, 'lost'); worry(w, 3); mercy('unsought'); w.gone = null; w.low = 1; } // nobody came looking
      else if (w.low === 1) { befriend(w, 'ignored'); worry(w, 2); }
      else worry(w, w.low ? 0.5 : w.chatted ? -0.5 : 0.2);
      w.strain = (w.strain || 0) * 0.92;
      w.nights = (w.nights || 0) + 1; w.lowAt = 0; w.chatted = w.gifted = false;
    });
    S.away.forEach((w) => { w.nights++; });
    const gave = (S.today || {}).jar; S.mercy = (S.mercy || 0) * MERCY.fade;
    S.day = 0; S.today = {}; S.guests.forEach((g) => { if (g && g.wait) g.wait = Math.min(g.wait, now() + 3000); });
    S.days = (S.days || 0) + 1; const met = growCloser(), news = comings().concat(planDay(), met); if (gave) news.push(pick(window.TOWN_JAR)); Object.keys(at).forEach((k) => delete at[k]); after();
    if (S.team.length > 1 && !S.sawGifts) pages.push(sideBySide);
    if (!news.length) turnPage(); else openModal('<h2 id="modal-title" class="lesson-title">Good morning</h2>' + news.map((n) => '<p class="news">' + n + '</p>').join('') + '<div class="says">' + DONE + 'All right</button></div>');
  }
  // Two gardeners start from opposite ends, so they don't get in each other's way
  const gardeners = () => S.team.filter((w) => w.job === 'garden');
  const rowsOf = (w) => { const all = S.objs.filter((o) => o.type === 'plot'); return gardeners().indexOf(w) % 2 ? all.reverse() : all; };
  const wage = (n) => { S.coins = Math.max(0, S.coins - WAGE * n); };
  function work(w, m, list) {
    const { need, urgent } = list, mostNeeded = (a, b) => (urgent[b] || 0) - (urgent[a] || 0) || need[b] - need[a];
    if (w.job === 'garden') {
      const plots = rowsOf(w), full = plots.find(ripe);
      if (full) { m.x = full.x; m.y = full.y; wage(1); harvest(full); return true; }
      const bare = plots.find((o) => !o.crop), crop = Object.keys(CROPS).filter((c) => need[c]).sort(mostNeeded)[0];
      if (!bare || !crop || (sheet && sheet.name === 'seeds')) return false; // don't take plots the player is planting
      m.x = bare.x; m.y = bare.y; plant(bare, crop); return true;
    }
    if (w.job === 'counter') {
      const i = S.guests.findIndex((g) => g && !g.poor && ready(g) && spare(list, g.want));
      if (i < 0 || (sheet && sheet.name === 'guest')) return false;
      wage(1); serve(i); return true;
    }
    const o = S.objs.find((k) => k.type === w.job), done = doneJobs(o).length;
    if (done) { wage(done); collect(o); return true; }
    const next = RECIPES.filter((k) => k.at === w.job && k.level <= S.level && need[k.out] && spare(list, k.needs, urgent[k.out])).sort((a, b) => mostNeeded(a.out, b.out))[0];
    if (!next || o.jobs.length >= queueOf(o)) return false;
    const rush = urgent[next.out];
    for (let i = Math.min(rush || need[next.out], queueOf(o) - o.jobs.length); i > 0 && spare(list, next.needs, rush); i--) cook(o, next.out);
    return true;
  }
  const BESIDE = { icehouse: [2.15, 0.5], shaver: [0.35, 2.15], pot: [2.2, 1.6], mortar: [2.15, 1.5], millstone: [2.15, 1.5], counter: [3.4, 3.4] };
  function helperSpot(w) {
    if (w.job === 'garden') { const m = at[w.who] || {}, o = rowsOf(w)[0] || { x: 12, y: 11 }; return [(m.x == null ? o.x : m.x) + 0.98, (m.y == null ? o.y : m.y) + 0.3]; }
    const o = S.objs.find((k) => k.type === (w.job === 'counter' ? 'shop' : w.job)), b = o.water ? [2.15, -0.5] : BESIDE[w.job];
    return b ? [o.x + b[0], o.y + b[1]] : null; // the bingsoo maker stands in the shop window
  }
  function drawHelper(c, w, t, dt) {
    if (w.gone || w.errand || phase() === 'night') return;
    const m = at[w.who] || {}, goal = helperSpot(w);
    if (m.px == null || still) { m.px = goal[0]; m.py = goal[1]; }
    const dx = goal[0] - m.px, dy = goal[1] - m.py, far = Math.hypot(dx, dy), go = far > 0.04;
    if (go) { const k = Math.min(1, dt * 3 / far); m.px += dx * k; m.py += dy * k; }
    const p = P(m.px, m.py), hop = !still && now() < (m.busy || 0) ? Math.abs(Math.sin(t * 12)) * 6 : 0;
    Scene.person(c, w.who, p[0], p[1] - hop, t, go, 'apron');
    if (w.low) {
      const y = p[1] - 74; bubble(c, p[0], y, 44, 30, w.low === 1 ? '#cfdcf2' : '#fffdf8');
      [-1, 0, 1].forEach((i) => Scene.oval(c, p[0] + i * 11, y - 24 - (still ? 0 : Math.max(0, Math.sin(t * 4 - i)) * 3), 3, 3, '#15110f', 0));
    } else if (S.coins < WAGE) { bubble(c, p[0], p[1] - 74, 34, 28); pic(c, 'coin', p[0], p[1] - 97, 20); }
    else if (w.restless && !w.restless.heard) { bubble(c, p[0], p[1] - 74, 38, 32, '#cfdcf2'); label(c, '?', p[0], p[1] - 98, 20); }
    else if (scenesOf(w).length) { bubble(c, p[0], p[1] - 74, 36, 30, '#ffe3ec'); pic(c, 'heart', p[0], p[1] - 98, 22); }
  }

  // ---------- The mullebanga ----------
  const millstone = () => S.objs.find((o) => o.type === 'millstone');
  const millPlot = () => { const o = millstone(); return o && !o.water && S.level >= WATERMILL.level; }; // the spot is marked on the river
  const canRaise = () => S.coins >= WATERMILL.cost && canPay(WATERMILL.food);
  function raiseMill() {
    if (!millPlot() || !canRaise()) { sound('no'); return; }
    closeSheet(); openModal('');
    Lesson.start({ root: $('modal-card'), job: 'raise', who: 'jang', crew: ['jang', 'junho', 'eun'].concat(S.team.slice(0, 3).map((w) => w.who)), names: GOODS, sound, finish: millUp });
    $('lesson').focus({ preventScroll: true });
  }
  // Coins and food are only spent once the wheel is up, so stopping halfway costs nothing.
  function millUp() {
    const o = millstone();
    if (!millPlot() || !canRaise()) { closeModal(); return; }
    S.coins -= WATERMILL.cost; pay(WATERMILL.food); delete S.first;
    o.water = true; o.x = WATERMILL.x; o.y = WATERMILL.y;
    // Whatever was already grinding speeds up too
    let t = now(); o.jobs.forEach((j) => { if (j.end > now()) { j.start = t; t += secsAt(o, recipe(j.out)) * 1000; j.end = t; } });
    S.team.forEach((w) => { if (w.job === 'millstone') delete at[w.who]; });
    stat('mullebanga'); earn(0, 40);
    const p = centre(o); lookAt(p[0], p[1] - 40); burst(p[0], p[1] - 40, ['#d8f0fb', '#fffdf8', '#f6c445', '#ff9dc0'], 50); sound('level');
    openModal('<div class="art">' + img('junho') + img('eun') + img('jang') + '</div><h2 id="modal-title">The mullebanga turns!</h2><p>The whole town pulled together, and then the whole town ate. It grinds ' + WATERMILL.faster + ' times faster and holds ' + WATERMILL.queue + ' batches.</p><p>“Hmph,” says Jang, who pulled the hardest.</p><button type="button" class="btn btn-go" data-do="modal-close">Let it roll!</button>');
    after();
  }

  // ---------- Jang's cart ----------
  function newCart() {
    const pool = Object.keys(CROPS).filter((c) => CROPS[c].level <= S.level).map((c) => ({ g: c, n: [4, 6], v: 3 }))
      .concat(RECIPES.filter((r) => r.at !== 'shop' && r.level <= S.level && r.out !== 'ice' && count(r.at)).map((r) => ({ g: r.out, n: [2, 3], v: 9 })));
    const crates = []; let coins = 15;
    while (crates.length < 3 && pool.length) {
      const k = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], n = pick(k.n);
      crates.push({ g: k.g, n, full: false }); coins += n * k.v;
    }
    S.cart = { crates, coins, xp: Math.round(coins / 4), back: 0 };
  }
  function fillCrate(i) {
    const k = S.cart.crates[i];
    if (k.full || have(k.g) < k.n) { sound('no'); return; }
    S.goods[k.g] -= k.n; k.full = true; sound('make');
    if (S.cart.crates.every((q) => q.full)) {
      S.cart.back = now() + CART_AWAY * 1000; cartLeft = now(); stat('cart');
      sound('coin'); earn(S.cart.coins, S.cart.xp, P(CART[0], CART[1], 90)); closeSheet(); toast('Off you go, Jang! He’ll be back soon.');
    }
    after();
  }
  let cartLeft = 0;

  // ---------- Building and land ----------
  let ghost = null; // { type, x, y, moving: object being moved or null }
  function landAt(x, y) { return REGIONS.find((r) => S.land.includes(r.id) && x >= r.x && x < r.x + 7 && y >= r.y && y < r.y + 7); }
  function fits(type, x, y, skip) {
    const [w, d] = sizeOf(type);
    for (let i = x; i < x + w; i++) for (let j = y; j < y + d; j++) if (!landAt(i, j)) return false;
    return !S.objs.some((o) => {
      if (o === skip) return false;
      const s = sizeOf(o.type);
      return x < o.x + s[0] && o.x < x + w && y < o.y + s[1] && o.y < y + d;
    });
  }
  function startPlacing(type, moving) {
    closeSheet();
    let spot = moving ? [moving.x, moving.y] : null;
    if (!spot) {
      const c = toWorld(V.w / 2, V.h * 0.45), t = toTile(c[0], c[1]);
      let best = 1e9;
      for (let x = 0; x < 21; x++) for (let y = 0; y < 14; y++) {
        if (!fits(type, x, y)) continue;
        // Nearest free spot, but not one tucked behind a taller building or right in front of a kitchen
        const s = sizeOf(type), mid = P(x + s[0] / 2, y + s[1] / 2, 12), d = x + y + (s[0] + s[1]) / 2;
        const tucked = S.objs.some((o) => o.type !== 'plot' && (depth(o) > d ? covers(o.type, o.x, o.y, mid) : o.jobs && covers(type, x, y, [centre(o)[0], centre(o)[1] - 20])));
        const far = Math.hypot(x + s[0] / 2 - t[0], y + s[1] / 2 - t[1]) + (tucked ? 100 : 0);
        if (far < best) { best = far; spot = [x, y]; }
      }
    }
    if (!spot) { toast('No room! Buy more land or move something.'); sound('no'); return; }
    ghost = { type, x: spot[0], y: spot[1], moving: moving || null };
    const s = sizeOf(type), p = P(spot[0] + s[0] / 2, spot[1] + s[1] / 2);
    lookAt(p[0], p[1]);
    placingBar();
  }
  function placingBar() {
    $('placing').hidden = !ghost; $('dock').hidden = !!ghost;
    if (!ghost) return;
    const ok = fits(ghost.type, ghost.x, ghost.y, ghost.moving);
    $('placing-text').innerHTML = ok ? '<b>' + nameOf(ghost.type) + '</b>: drag it or tap where it should go.' : '<b>Something is in the way.</b> Try another spot.';
    $('place-yes').disabled = !ok;
    $('place-yes').innerHTML = ghost.moving ? 'Put it here' : 'Build ' + coin(priceOf(item(ghost.type)));
  }
  function place() {
    if (!ghost || !fits(ghost.type, ghost.x, ghost.y, ghost.moving)) return;
    const { type, x, y, moving } = ghost;
    let o = moving;
    if (moving) { moving.x = x; moving.y = y; }
    else {
      const i = item(type), cost = priceOf(i);
      if (S.coins < cost) { toast('Not enough coins'); sound('no'); return; }
      S.coins -= cost;
      o = { id: S.nextId++, type, x, y, bought: true };
      if (BUILDINGS[type]) o.jobs = [];
      S.objs.push(o); stat('build_' + type); if (i.charm) stat('decorate');
      earn(0, BUILDINGS[type] || type === 'house' ? 10 : 2);
    }
    const p = centre(o); squash[o.id] = now(); burst(p[0], p[1] - 10, ['#f1d9a6', '#fffdf8', '#b5e08c'], 16); sound('build');
    ghost = null; after(); placingBar();
    if (type === 'plot' && !moving && count('plot') === TWO_GARDENERS && gardeners().length) toast('The garden has room for a second helper now');
    // Plots usually come in rows, so offer the next one straight away.
    const i = item(type);
    if (type === 'plot' && !moving && count('plot') < i.max && S.coins >= priceOf(i)) {
      const next = [[x, y + 1], [x + 1, y], [x, y - 1], [x - 1, y]].find((q) => fits('plot', q[0], q[1]));
      if (next) { ghost = { type, x: next[0], y: next[1], moving: null }; placingBar(); }
    }
  }
  function sell(o) {
    if (o.type === 'house' && S.team.length > rooms() - TEAM.houseRooms) { toast('Your helpers live there!'); sound('no'); return; }
    const back = Math.floor(item(o.type).cost / 2);
    S.objs = S.objs.filter((k) => k !== o); const p = centre(o); earn(back, 0, [p[0], p[1] - 30]); sound('coin'); closeSheet(); after();
  }
  function buyLand(id) {
    const r = REGIONS.find((k) => k.id === id);
    if (S.coins < r.cost || S.level < r.level || S.land.includes(id)) { sound('no'); return; }
    S.coins -= r.cost; S.land.push(id); stat('land'); earn(0, 20); sound('level'); closeSheet();
    for (let i = 0; i < 6; i++) { const p = P(r.x + 1 + Math.random() * 5, r.y + 1 + Math.random() * 5); burst(p[0], p[1], ['#6aa556', '#b5e08c', '#fffdf8'], 10); }
    toast('This land is yours!'); after();
  }

  // ---------- Panels ----------
  let sheet = null, sheetSig = '';
  const img = (id, alt) => '<img src="' + Scene.uri(id) + '" alt="' + (alt || '') + '" data-art="' + id + '">';
  const coin = (n) => '<span class="cost">' + img('coin', 'coins') + n + '</span>';
  const thumb = (type) => '<canvas data-thumb="' + type + '" width="132" height="132"></canvas>';
  const time = (s) => (s < 60 ? s + ' sec' : Math.round(s / 60) + ' min');
  function drawThumbs(root) {
    const pic2 = root.querySelector('#mill-pic');
    if (pic2) { const c = pic2.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.translate(92, 98); c.scale(0.76, 0.76); Scene.watermill(c, 0, 0, 0.3, 0, 0); }
    root.querySelectorAll('[data-thumb]').forEach((cv) => {
      const c = cv.getContext('2d'), type = cv.dataset.thumb, s = sizeOf(type), tall = TALL[type] || BUILDINGS[type].tall;
      const h = (s[0] + s[1]) * HH + tall, w = (s[0] + s[1]) * HW, k = Math.min(128 / h, 128 / w);
      c.lineJoin = c.lineCap = 'round';
      c.translate(66, 66); c.scale(k, k); c.translate(0, -((s[0] + s[1]) * HH - tall) / 2);
      if (type === 'plot') Scene.plot(c, null, 0, 0, 0); else Scene.building(c, type, s, 0, 0);
    });
  }
  const needs = (n) => '<span class="needs">' + Object.keys(n).map((g) =>
    '<span class="' + (have(g) < n[g] ? 'short' : '') + '">' + img(g, GOODS[g]) + have(g) + '/' + n[g] + '</span>').join('') + '</span>';

  const travelGift = (who) => '<p class="gift-line">' + sign(who) + ' ' + GIFTED[GIFT_OF[who]].about + ' ' + GIFTED[GIFT_OF[who]].struggle + '</p>';
  const jobTiles = (list, on) => '<div class="tiles jobs">' + list.map((j) => '<button type="button" class="tile' + (j === on ? ' on' : '') + '" data-do="teach" data-id="' + j + '">' + img(JOBS[j].icon) + JOBS[j].name + '<small>' + JOBS[j].does + '</small></button>').join('') + '</div>';
  const firstButton = (act, id, name, on) => (S.team.length ? '<button type="button" class="btn' + (on ? ' btn-go' : '') + '" data-do="' + act + '" data-id="' + id + '" aria-pressed="' + on + '" aria-label="Prioritize ' + name + '">' + (on ? 'Prioritized' : 'Prioritize') + '</button>' : '');
  const sceneRow = (key) => { const [a, b] = key.split('+'); return '<div class="recipe scene-row"><span class="two">' + img(a) + img(b) + '</span><div><b>' + folk(a).name + ' and ' + folk(b).name + '</b>are having a moment</div><button type="button" class="btn btn-go" data-do="listen" data-id="' + key + '">Listen in</button></div>'; };
  // Who works beside someone, and what they do for each other
  function besides(w) {
    const by = sideBy(w), name = folk(w.who).name; if (!by.length) return '';
    return '<h3>Works beside</h3><div class="beside">' + by.map((k) => { const n = folk(k.who).name;
      return '<div>' + face(k) + '<p><b>' + n + '</b> ' + sign(k.who) + '<br>' + CLOSE[close(w.who, k.who)] + '. ' + (lifts(k.who, w.who) ? n + ' ' + GIFTED[GIFT_OF[k.who]].helps + ' ' + name + '’s hard days.' : lifts(w.who, k.who) ? name + ' ' + GIFTED[GIFT_OF[w.who]].helps + ' ' + n + '’s hard days.' : 'They understand each other.') + '</p></div>'; }).join('') + '</div>' +
      (by.some((k) => lifts(k.who, w.who)) ? '' : '<p class="hint">Somebody with ' + GIFTED[Object.keys(GIFTED).find((g) => GIFTED[g].lifts === GIFT_OF[w.who])].name.toLowerCase() + ' close by would help on the hard days.</p>');
  }
  const PANELS = {
    seeds() {
      return '<h2 id="sheet-title">Plant a seed</h2><p>Pick one, then swipe across your empty plots.</p><div class="tiles">' +
        Object.keys(CROPS).map((c) => {
          const locked = CROPS[c].level > S.level;
          return '<button type="button" class="tile' + (brush === c ? ' on' : '') + '" data-do="seed" data-id="' + c + '"' + (locked ? ' disabled' : '') + '>' + img(c) + GOODS[c] +
            '<small>' + (locked ? 'Level ' + CROPS[c].level : time(CROPS[c].secs)) + '</small></button>';
        }).join('') + '</div><div class="row"><button type="button" class="btn" data-do="move">Move this plot</button></div>';
    },
    growing(o) {
      return '<div class="head">' + img(o.crop) + '<div><h2 id="sheet-title">' + GOODS[o.crop] + '</h2><p>Growing. Ready in <b data-left="' + (o.t0 + CROPS[o.crop].secs * 1000) + '"></b></p></div></div>';
    },
    kitchen(o) {
      const b = look(o), list = RECIPES.filter((r) => r.at === o.type);
      let h = '<h2 id="sheet-title">' + b.name + '</h2><p>' + b.text + '</p><div class="queue">';
      for (let i = 0; i < queueOf(o); i++) {
        const j = o.jobs[i];
        h += j ? '<div class="slot full' + (j.end <= now() ? ' ready' : '') + '">' + img(j.out, GOODS[j.out]) + (j.end > now() ? '<i data-from="' + j.start + '" data-to="' + j.end + '"></i>' : '') + '</div>' : '<div class="slot"></div>';
      }
      h += (doneJobs(o).length ? '<button type="button" class="btn btn-go" data-do="collect">Collect</button>' : '') + '</div>';
      h += list.map((r) => {
        const locked = r.level > S.level;
        return '<div class="recipe">' + img(r.out) + '<div><b>' + GOODS[r.out] + '</b>' +
          (locked ? '<span class="needs">Unlocks at level ' + r.level + '</span>' : Object.keys(r.needs).length ? needs(r.needs) : '<span class="needs">Free</span>') + '</div>' +
          '<button type="button" class="btn btn-pink" data-do="cook" data-id="' + r.out + '"' + (locked || !canPay(r.needs) || o.jobs.length >= queueOf(o) ? ' disabled' : '') + '>' + b.verb + '</button></div>';
      }).join('');
      if (o.type === 'millstone' && millPlot()) h += '<div class="recipe"><canvas id="mill-pic" width="180" height="180"></canvas><div><b>Too slow?</b>Let the river turn it.</div><button type="button" class="btn btn-go" data-do="mill">Plan it</button></div>';
      return h + (o.type === 'shop' || o.water ? '' : '<div class="row"><button type="button" class="btn" data-do="move">Move</button></div>');
    },
    guest(i) {
      const g = S.guests[i], f = visitor(g.who), c = g.poor ? 0 : charm();
      return '<div class="head">' + img(g.who) + '<div><h2 id="sheet-title">' + f.name + '</h2><p>“' + g.line + '”</p></div></div>' +
        (g.poor ? '<p class="hint">Your helpers will leave this one for you to decide.</p>' : '') + Object.keys(g.want).map((b) => '<div class="recipe">' + img(b) + '<div><b>' + GOODS[b] + '</b><span class="needs"><span class="' + (have(b) < g.want[b] ? 'short' : '') + '">You have ' + have(b) + ' of ' + g.want[b] + '</span></span></div>' +
          (have(b) < g.want[b] ? '<button type="button" class="btn" data-do="go-shop">Make it</button>' : '<span></span>') + '</div>').join('') +
        '<div class="row"><button type="button" class="btn btn-go" data-do="serve"' + (ready(g) ? '' : ' disabled') + '>' + (g.poor ? 'Give it freely' : 'Serve for ' + coin(payFor(g))) + '</button><button type="button" class="btn" data-do="away">Not today</button></div>' +
        (c ? '<p style="margin-top:12px">Your pretty town adds ' + c + '% to every order.</p>' : '');
    },
    cart() {
      const k = S.cart;
      return '<div class="head">' + img('jang') + '<div><h2 id="sheet-title">Jang’s cart</h2><p>' + (k.back ? 'Jang is out delivering.' : '“Hmph. Fill it up, then.”') + '</p></div></div>' +
        (k.back || !S.team.length ? '' : '<p>Prioritize something and your helpers make it first and save it for Jang.</p>') +
        (k.back ? '<p>Back in <b data-left="' + k.back + '"></b></p>' : k.crates.map((c, i) => '<div class="recipe">' + img(c.g) + '<div><b>' + GOODS[c.g] + '</b><span class="needs"><span class="' + (!c.full && have(c.g) < c.n ? 'short' : '') + '">' + (c.full ? 'Loaded' : have(c.g) + '/' + c.n) + '</span></span></div>' +
          '<div class="pair">' + (c.full ? '' : firstButton('crate-first', i, GOODS[c.g], !!c.first)) + '<button type="button" class="btn btn-pink" data-do="crate" data-id="' + i + '"' + (c.full || have(c.g) < c.n ? ' disabled' : '') + '>' + (c.full ? 'Done' : 'Load') + '</button></div></div>').join('') +
          '<div class="row" style="align-items:center">Pays ' + coin(k.coins) + '</div>');
    },
    basket() {
      const list = Object.keys(GOODS).filter((g) => have(g) > 0);
      return '<h2 id="sheet-title">Your basket</h2>' + (list.length ? '<p>Everything you’ve grown and made.</p><div class="tiles">' + list.map((g) => '<div class="tile">' + img(g) + GOODS[g] + '<small>' + have(g) + '</small></div>').join('') + '</div>'
        : '<p>It’s empty. Pick some crops or cut some ice to fill it.</p>');
    },
    build() {
      return '<h2 id="sheet-title">Build</h2><p>Decorations make customers pay more. Every house has room for two helpers, and every two houses bring one more customer.</p><div class="tiles">' + SHOP_ITEMS.map((i) => {
        const locked = i.level > S.level, full = i.max && count(i.type) >= i.max, cost = priceOf(i);
        return '<button type="button" class="tile" data-do="buy" data-id="' + i.type + '"' + (locked || full || S.coins < cost ? ' disabled' : '') + '>' + thumb(i.type) + i.name +
          '<small>' + (locked ? 'Level ' + i.level : full ? 'Built' : coin(cost)) + (i.charm && !locked ? ' +' + i.charm + '%' : '') + '</small></button>';
      }).join('') + '</div>';
    },
    decor(o) {
      const i = item(o.type);
      return '<h2 id="sheet-title">' + i.name + '</h2><p>Adds ' + i.charm + '% to every order.</p><div class="row"><button type="button" class="btn btn-pink" data-do="move">Move</button>' +
        (o.bought ? '<button type="button" class="btn" data-do="sell">Sell for ' + coin(Math.floor(i.cost / 2)) + '</button>' : '') + '</div>';
    },
    land(id) {
      const r = REGIONS.find((k) => k.id === id), low = S.level < r.level;
      return '<h2 id="sheet-title">Land for sale</h2><p>Room for more plots, houses and decorations.</p><div class="row"><button type="button" class="btn btn-go" data-do="land" data-id="' + id + '"' + (low || S.coins < r.cost ? ' disabled' : '') + '>' +
        (low ? 'Unlocks at level ' + r.level : 'Buy for ' + coin(r.cost)) + '</button></div>';
    },
    traveler() {
      const t = S.traveler, f = folk(t.who), k = t.learned, full = S.team.length >= rooms(), cost = hirePrice();
      if (t.back) {
        const w = S.away.find((q) => q.who === t.who);
        return '<div class="head">' + img(f.id) + '<div><h2 id="sheet-title">' + f.name + ' has come back</h2></div></div>' + says(w.thief ? HEARTS[t.who].hard.back : ROAD[t.who].back) +
          '<ul class="facts">' + (w.thief ? HEARTS[t.who].hard.signs : ROAD[t.who].news).map((q) => '<li>' + q + '</li>').join('') + '</ul>' +
          (full ? '<p><b>There’s no free room right now.</b> Build a neighbour’s house, and ' + f.name + ' will wait.</p>' : '') +
          (k ? '<div class="row"><button type="button" class="btn btn-go" data-do="hire"' + (full ? ' disabled' : '') + '>Welcome home</button>' : '<h3>Somebody else does the old job now. What should ' + f.name + ' learn?</h3>' + jobTiles(openJobs()) + '<div class="row">') +
          '<button type="button" class="btn" data-do="bye">Not yet</button></div>' + (w.took ? '<p class="hint">' + f.name + ' brought back ' + w.took + ' coins.</p>' : '');
      }
      const top = '<div class="head">' + img(f.id) + '<div><h2 id="sheet-title">' + f.name + '</h2><p>“' + f.hello + '”</p></div></div>' + travelGift(t.who);
      const roomless = full ? '<p><b>There’s no free room yet.</b> Build a neighbour’s house so ' + f.name + ' has somewhere to live.</p>' : '';
      const bye = '<button type="button" class="btn" data-do="bye">Wish them well</button>';
      if (k) return top + '<div class="recipe">' + img(JOBS[k.job].icon) + '<div><b>' + JOBS[k.job].name + '</b><span class="needs">' + stars(k.stars) + '</span></div><button type="button" class="btn" data-do="again" data-id="' + k.job + '">Teach again</button></div>' + roomless +
        '<div class="row"><button type="button" class="btn btn-go" data-do="hire"' + (full || S.coins < cost ? ' disabled' : '') + '>Hire for ' + coin(cost) + '</button>' + bye + '</div>';
      return top + roomless + '<h3>Which job will you show them?</h3>' + jobTiles(openJobs()) + '<div class="row">' + bye + '</div>';
    },
    team() {
      const first = (w) => (w.gone || w.low || (w.restless && !w.restless.heard) ? 2 : w.pitch || w.restless || w.errand ? 1 : 0), talks = []; S.team.forEach((a, i) => S.team.slice(i + 1).forEach((b) => { if (about(a) && about(b) && scene(a.who, b.who)) talks.push(pairOf(a.who, b.who)); }));
      return '<h2 id="sheet-title">Your helpers</h2><p>Each one earns ' + WAGE + ' coin for every job. Rooms: ' + S.team.length + ' of ' + rooms() + ' taken.</p>' + talks.slice(0, 2).map(sceneRow).join('') + S.team.slice().sort((a, b) => first(b) - first(a)).map((w) =>
        '<div class="recipe">' + face(w) + '<div><b>' + folk(w.who).name + '</b>' + JOBS[w.job].name + ' ' + sign(w.who) + '<span class="needs">' + stars(w.stars) + hearts(w) + '</span>' + (first(w) ? '<small class="mood">' + mood(w) + '</small>' : w.chatted ? '' : '<small class="mood">Free for a chat</small>') + '</div><button type="button" class="btn ' + (first(w) ? 'btn-go' : 'btn-pink') + '" data-do="visit" data-id="' + w.who + '" aria-label="Visit ' + folk(w.who).name + '">Visit</button></div>').join('') +
        S.away.map((w) => '<div class="recipe">' + img(w.who + '_low') + '<div><b>' + folk(w.who).name + '</b>' + (w.coming ? 'On the way home' : w.thief ? 'Had to go, and the door is open' : 'Out on the road, and the door is open') + '</div>' + (w.coming || (S.traveler && S.traveler.who === w.who) ? '<span></span>' : '<button type="button" class="btn btn-pink" data-do="seek" data-id="' + w.who + '">Send a friend</button>') + '</div>').join('') +
        S.far.map((w) => '<div class="recipe">' + img(w.who) + '<div><b>' + folk(w.who).name + '</b>' + (w.wrote ? 'Made a home somewhere else' : 'Gone, and nobody knows where') + '</div>' + (w.wrote ? '<button type="button" class="btn" data-do="letter" data-id="' + w.who + '">Read the letter</button>' : '<span></span>') + '</div>').join('') +
        (S.team.length > 1 ? '<h3>Faith, hope and love</h3>' + circle() : '') +
        (S.ideas.length ? '<h3>Ideas they brought to the shop</h3><ul class="facts">' + S.ideas.map((id) => '<li>' + ideaName(id) + '</li>').join('') + '</ul>' : '') +
        (S.team.length >= rooms() ? '<p style="margin-top:12px">Build a neighbour’s house to make room for two more.</p>' : '');
    },
    seek(who) {
      const a = S.away.find((k) => k.who === who), n = folk(who).name, out = S.team.find((k) => k.errand), g = GIFTED[GIFT_OF[who]];
      return '<div class="head">' + img(who + '_low') + '<div><h2 id="sheet-title">Who should go and find ' + n + '?</h2><p>' + sign(who) + ' ' + g.needs + '</p></div></div>' +
        (out ? '<p>' + folk(out.who).name + ' is out looking already, and will be back in the morning.</p>' : phase() !== 'day' ? '<p>It’s getting dark. Send somebody in the morning.</p>' : '<p>They’ll be gone until morning. It may not work, and it can be worth trying again.</p>') +
        '<div class="tiles">' + S.team.map((w) => '<button type="button" class="tile' + (lifts(w.who, who) ? ' on' : '') + '" data-do="send" data-id="' + w.who + ':' + who + '"' + (out || phase() !== 'day' || !canSend(w) ? ' disabled' : '') + '>' + face(w) + folk(w.who).name + sign(w.who) +
          '<small>' + (!canSend(w) ? mood(w) : close(w.who, who) > 1 ? 'Like family to ' + n : close(w.who, who) ? n + '’s friend' : lifts(w.who, who) ? 'Knows how it feels' : 'Willing to try') + '</small></button>').join('') + '</div>' +
        (a.tries ? '<p class="hint">Somebody has been to look already. ' + n + ' knows that you haven’t forgotten.</p>' : '');
    },
    person(who) {
      const w = mate(who), f = folk(who), h = HEARTS[who], later = (w.talkAt || 0) > now();
      const top = '<div class="head">' + face(w) + '<div><h2 id="sheet-title">' + f.name + '</h2>' + hearts(w) + '<p>' + mood(w) + '</p></div></div>' + travelGift(who) + scenesOf(w).map((k) => sceneRow(pairOf(who, k.who))).join('') + ideaHint(w);
      if (w.errand) return top + '<p>' + f.name + ' will be back in the morning.</p>';
      if (w.gone) return top + '<p>' + h.hard.hint + '</p>' + (w.gone.home ? '<div class="row"><button type="button" class="btn btn-go" data-do="door" data-id="' + who + '">Go to the door</button></div>' : '<p>Close this and look around town for ' + f.name + '.</p>');
      const known = h.talks.slice(0, Math.max(w.talked || 0, w.heardAt == null ? 0 : Math.min(h.talks.length, w.heardAt + 1))).map((t) => t.fact);
      const facts = h.chats.slice(0, w.chats || 0).concat(known, storyOf(w) ? [] : STORIES[who].after), kind = h.kind.slice(0, w.kind || 0);
      const act = w.low ? ['talk', later ? 'Needs a little time' : w.stole ? 'Is there something you want to tell me?' : 'How are you, really?', later] : w.restless && !w.restless.heard ? ['why', later ? 'Needs a little time' : 'Are you thinking of leaving?', later] : w.pitch ? ['pitch', 'What is it?', false] : ['chat', w.chatted ? 'You talked today' : 'Sit and chat', w.chatted];
      const tile = (g, name, small, off) => '<button type="button" class="tile' + (knows(w) && h.loves === g ? ' on' : '') + '" data-do="gift" data-id="' + who + ':' + g + '"' + (off || w.gifted || w.stole ? ' disabled' : '') + '>' + img(g) + name + '<small>' + (knows(w) && h.loves === g ? '♥ ' : '') + (newGift(w, g) ? small : 'Given lately') + '</small></button>';
      return top + '<div class="row">' + '<button type="button" class="btn btn-go" data-do="' + act[0] + '" data-id="' + who + '"' + (act[2] ? ' disabled' : '') + '>' + act[1] + '</button>' +
        '<button type="button" class="btn btn-pink" data-do="train" data-id="' + who + '">Teach</button></div>' + besides(w) +
        (kind.length ? '<h3>Kind things ' + f.name + ' has said to you</h3><ul class="facts kind">' + kind.map((t) => '<li>' + quote(t) + '</li>').join('') + '</ul>' : '') +
        '<h3>What you know about ' + f.name + '</h3>' + (facts.length ? '<ul class="facts">' + facts.map((t) => '<li>' + t + '</li>').join('') + '</ul>' : '<p>Not much yet. Trust takes time.</p>') +
        '<h3>Give a gift</h3>' + (w.gifted ? '<p>You gave ' + f.name + ' something today.</p>' : '<p>A gift is a nice surprise now and then. Talking is what brings you closer.</p>') + '<div class="tiles">' +
        TREATS.filter((g) => have(g) || (knows(w) && h.loves === g)).map((g) => tile(g, GOODS[g], have(g) + ' in basket', !have(g))).join('') +
        Object.keys(GIFTS).map((g) => tile(g, GIFTS[g].name, coin(GIFTS[g].cost), S.coins < GIFTS[g].cost)).join('') + '</div>';
    },
    mill() {
      const m = WATERMILL;
      return '<div class="head">' + '<canvas id="mill-pic" width="180" height="180"></canvas>' + '<div><h2 id="sheet-title">Build a mullebanga</h2><p>A water mill, so the river does the hard part. It grinds ' + m.faster + ' times faster than the millstone.</p></div></div>' +
        '<h3>Feed the builders</h3>' + (S.team.length ? '<p class="hint">Prioritize a food and your helpers make it first and save it for the builders.</p>' : '') +
        Object.keys(m.food).map((g) => '<div class="recipe">' + img(g) + '<div><b>' + GOODS[g] + '</b>' + needs({ [g]: m.food[g] }) + '</div>' +
          (firstButton('first', g, GOODS[g], prioritized(g)) || '<span></span>') + '</div>').join('') +
        '<div class="recipe">' + img('coin') + '<div><b>Wood and rope</b><span class="needs"><span class="' + (S.coins < m.cost ? 'short' : '') + '">' + S.coins + '/' + m.cost + '</span></span></div><span></span></div>' +
        '<div class="row"><button type="button" class="btn btn-go" data-do="raise"' + (canRaise() ? '' : ' disabled') + '>Call the whole town</button></div>';
    },
    train(w) {
      return '<div class="head">' + img(w.who) + '<div><h2 id="sheet-title">Teach ' + folk(w.who).name + '</h2><p>Practise for more stars, or show them a different job.</p></div></div>' + jobTiles(openJobs(w.job), w.job);
    },
    menu() {
      return '<h2 id="sheet-title">Rosy Bingsoo Town</h2><p>' + (!Cloud.on ? 'Your town saves by itself in this browser' : Cloud.failed ? 'Your town isn’t saving right now' : 'Your town saves by itself to your Claude account') + ', and keeps growing while you’re away.</p><div class="row">' +
        '<button type="button" class="btn btn-pink" data-do="sound">Sound: ' + (S.sound ? 'on' : 'off') + '</button><a class="btn" style="color:inherit;text-decoration:none" href="https://totallynormalchristians.com">Totally Normal Christians</a>' +
        '<button type="button" class="btn" data-do="reset-ask">Start over</button></div><h3>How your town looks</h3><div class="tiles looks">' + lookTile('ink', 'Drawn') + lookTile('felt', 'Felt') + '</div>';
    },
    reset() {
      return '<h2 id="sheet-title">Start over?</h2><p>This clears your whole town and can’t be undone.</p><div class="row"><button type="button" class="btn" data-do="close">Keep my town</button><button type="button" class="btn btn-pink" data-do="reset">Yes, start over</button></div>';
    }
  };
  // The two looks. Felt is bought once, and after that both are free to wear.
  const FELT_COST = 500;
  function lookTile(look, name) {
    const mine = look === 'ink' || S.felt, on = mine && (S.look || 'ink') === look;
    return '<button type="button" class="tile' + (on ? ' on' : '') + '" data-do="look" data-id="' + look + '"' + (mine ? ' aria-pressed="' + on + '"' : S.coins < FELT_COST ? ' disabled' : '') + '>' +
      '<img src="' + Scene.uri('bowl_redbean', look) + '" alt="" data-art="bowl_redbean" data-look="' + look + '">' + name + (mine ? '<small>' + (on ? 'On' : 'Tap to use') + '</small>' : coin(FELT_COST)) + '</button>';
  }
  function wear(look) {
    if (look === 'felt' && !S.felt) {
      if (S.coins < FELT_COST) return;
      S.coins -= FELT_COST; S.felt = true; sound('level'); toast('Felt is yours! Switch back and forth any time.');
    } else sound('pop');
    S.look = look; after(); dress();
  }
  function openSheet(name, arg, world, room) {
    if (name === 'menu') Scene.make('felt', 'bowl_redbean').then(hang);
    sheet = { name, arg }; sheetSig = '';
    $('sheet').hidden = true; void $('sheet').offsetWidth; $('sheet').hidden = false; $('dock').hidden = true;
    renderSheet(); $('sheet').scrollTop = 0;
    if (world) lookAt(world[0], world[1], true, room);
    sound('pop');
  }
  function closeSheet() {
    if (!sheet) return;
    sheet = null; brush = null; $('sheet').hidden = true; $('sheet-body').innerHTML = ''; $('dock').hidden = !!ghost;
  }
  function renderSheet() {
    if (!sheet) return;
    const a = sheet.arg;
    // Close panels whose subject has moved on
    if (sheet.name === 'growing' && (!a.crop || ripe(a))) { closeSheet(); return; }
    if (sheet.name === 'mill' && !millPlot()) { closeSheet(); return; }
    if (sheet.name === 'person' && !mate(a)) { closeSheet(); return; }
    if (sheet.name === 'seek' && !S.away.some((k) => k.who === a && !k.coming)) { closeSheet(); return; }
    if (sheet.name === 'traveler' && !S.traveler) { closeSheet(); return; }
    if (sheet.name === 'guest' && !(S.guests[a] && S.guests[a].want)) { closeSheet(); return; }
    const html = PANELS[sheet.name](a);
    if (html !== sheetSig) {
      sheetSig = html;
      const act = document.activeElement, key = act && $('sheet-body').contains(act) && act.dataset.do ? [act.dataset.do, act.dataset.id] : null;
      $('sheet-body').innerHTML = html; drawThumbs($('sheet-body'));
      if (key) { const b = [...$('sheet-body').querySelectorAll('[data-do]')].find((k) => k.dataset.do === key[0] && k.dataset.id === key[1]); if (b) b.focus({ preventScroll: true }); }
    }
    $('sheet-body').querySelectorAll('[data-to]').forEach((i) => { const f = +i.dataset.from, t = +i.dataset.to; i.style.width = Math.max(0, Math.min(100, (now() - f) / (t - f) * 100)) + '%'; });
    $('sheet-body').querySelectorAll('[data-left]').forEach((b) => { b.textContent = time(Math.max(1, Math.ceil((+b.dataset.left - now()) / 1000))); });
  }
  function visit(w) { const m = at[w.who]; openSheet('person', w.who, m && m.px != null ? P(m.px, m.py) : null); }
  const openBuild = () => openSheet('build');
  function openModal(html) { Lesson.stop(); $('modal-card').innerHTML = html; drawThumbs($('modal-card')); $('modal').hidden = false; const b = $('modal-card').querySelector('button'); if (b) b.focus({ preventScroll: true }); }
  function closeModal() { Lesson.stop(); $('modal').hidden = true; if (evening) { evening = false; morning(); } if (!S.welcomed) { S.welcomed = true; save(); } if ($('modal').hidden) turnPage(); }
  const pages = []; // things to show one after another, once the panel that's open is closed
  const turnPage = () => { if (pages.length) pages.shift()(); };

  function hud() {
    $('team-btn').hidden = !S.team.length;
    const low = S.team.find((w) => w.low || w.gone || (w.restless && !w.restless.heard)); $('team-btn').classList.toggle('alert', !!low);
    $('team-btn').setAttribute('aria-label', low ? 'Helpers. ' + folk(low.who).name + (low.gone ? ' is missing' : low.restless && !low.low ? ' is thinking about leaving' : ' is having a hard time') : 'Helpers');
    $('coin-no').textContent = S.coins; $('level-no').textContent = S.level;
    const a = LEVELS[S.level], b = LEVELS[S.level + 1];
    $('level-fill').style.width = (b ? Math.min(100, (S.xp - a) / (b - a) * 100) : 100) + '%';
    $('level-text').textContent = 'Level ' + S.level + (b ? ', ' + (b - S.xp) + ' experience to the next level' : '');
    const g = GOALS[S.goal];
    $('goal').classList.toggle('done', !!cheer);
    $('goal-text').textContent = cheer ? 'Yay, you did it!' : g ? g.text : 'Every goal is done!';
    $('goal-count').textContent = cheer ? '+' + cheer.coins + ' coins' : g && g.n > 1 ? Math.min(goalCount(g), g.n) + ' of ' + g.n : '';
  }
  function after() { save(); hud(); renderSheet(); }
  // Draw a different town from scratch: after starting over, or when a saved one arrives
  function showTown() {
    Lesson.stop(); $('modal').hidden = true; if (ghost) { ghost = null; placingBar(); }
    pages.length = 0; evening = false; cheer = null; travelerX = null; Object.keys(at).forEach((k) => delete at[k]); pops = []; bits = []; leaving = []; closeSheet(); home(); hud(); dress();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-do]');
    if (!b || b.disabled) return;
    const a = sheet && sheet.arg, id = b.dataset.id;
    ({
      close: closeSheet, 'modal-close': closeModal,
      seed() { brush = id; if (!a.crop) plant(a, id); else toast('Swipe across your empty plots'); if (!S.objs.some((o) => o.type === 'plot' && !o.crop)) closeSheet(); else { sheet.arg = S.objs.find((o) => o.type === 'plot' && !o.crop); renderSheet(); } },
      cook() { cook(a, id); }, collect() { collect(a); },
      serve() { serve(a); }, away() { sendAway(a); },
      'go-shop'() { const o = S.objs.find((k) => k.type === 'shop'); openSheet('kitchen', o, centre(o)); },
      teach() { teach(id, sheet.name === 'train' ? a : null); }, again() { teach(id, null); }, train() { openSheet('train', mate(id)); },
      visit() { visit(mate(id)); }, talk() { talk(mate(id)); }, chat() { chat(mate(id)); }, answer() { const [who, i] = id.split(':'); answerChat(mate(who), +i); },
      door() { const h = hideout(mate(id)); closeSheet(); lookAt(h[0], h[1] - h[2]); }, found() { const [who, i] = id.split(':'); foundReply(mate(who), +i); }, judge() { const [who, i] = id.split(':'); judge(mate(who), +i); },
      listen() { listenIn(id); }, why() { askWhy(mate(id)); }, stay() { const [who, i] = id.split(':'); stayReply(mate(who), +i); }, seek() { openSheet('seek', id); }, send() { send(...id.split(':')); }, letter() { closeSheet(); letter(id); },
      pitch() { pitch(mate(id)); }, 'try-idea'() { tryIdea(mate(id)); }, intend() { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); sound('pop'); }, pray,
      jar() { const on = b.getAttribute('aria-pressed') !== 'true'; $('modal-card').querySelectorAll('[data-do=jar]').forEach((k) => { const yes = on && k === b; k.setAttribute('aria-pressed', yes); k.classList.toggle('on', yes); }); sound('pop'); },
      reply() { const [who, i] = id.split(':'); reply(mate(who), +i); }, gift() { const [who, g] = id.split(':'); gift(mate(who), g); },
      mill() { openSheet('mill', null, P(WATERMILL.x + 1, WATERMILL.y + 1)); }, raise: raiseMill,
      'crate-first'() { const k = S.cart.crates[+id]; k.first = !k.first; sound('pop'); after(); },
      first() { S.first = Object.assign({}, S.first, { [id]: !prioritized(id) }); sound('pop'); after(); },
      hire() { closeSheet(); hire(); }, bye() { closeSheet(); farewell(); }, 'lesson-stop': closeModal,
      crate() { fillCrate(+id); },
      buy() { startPlacing(id); }, move() { startPlacing(a.type, a); }, sell() { sell(a); }, land() { buyLand(id); },
      sound() { S.sound = !S.sound; after(); sound('pop'); },
      look() { wear(id); },
      'reset-ask'() { openSheet('reset'); },
      reset() { const n = (S.resets || 0) + 1; S = fresh(); S.resets = n; showTown(); save(); welcome(); },
      'play-anyway'() { $('modal').hidden = true; if (!S.welcomed) welcome(); }
    }[b.dataset.do] || (() => {}))();
  });
  $('sheet-close').onclick = closeSheet;
  $('basket-btn').onclick = () => openSheet('basket');
  $('team-btn').onclick = () => openSheet('team');
  $('build-btn').onclick = openBuild;
  $('menu-btn').onclick = () => openSheet('menu');
  $('goal').onclick = showGoal;
  $('place-no').onclick = () => { ghost = null; placingBar(); };
  $('place-yes').onclick = place;

  // ---------- Touch, mouse and keys ----------
  const fingers = new Map();
  let drag = null, pinch = 0;
  const plotAt = (w) => { const t = toTile(w[0], w[1]); const x = Math.floor(t[0]), y = Math.floor(t[1]); return S.objs.find((o) => o.type === 'plot' && o.x === x && o.y === y); };
  // Is this world point on the picture of a building standing at (x, y)?
  function covers(type, x, y, w, o) {
    const s = sizeOf(type), p = P(x + s[0] / 2, y + s[1] / 2), half = (s[0] + s[1]) * HW / 2;
    const tall = o && o.water ? WATERMILL.tall : TALL[type] || BUILDINGS[type].tall, dx = Math.abs(w[0] - p[0]) / half;
    return dx < 0.92 && w[1] < p[1] + (1 - dx) * half / 2 && w[1] > p[1] - tall * (1 - dx * 0.35);
  }
  function hit(w) {
    const near = (p, r, h) => Math.abs(w[0] - p[0]) < r && w[1] < p[1] + 8 && w[1] > p[1] - h;
    const lost = S.team.find((k) => k.gone && (() => { const h = hideout(k); return Math.abs(w[0] - h[0]) < 36 && w[1] < (k.gone.home ? h[1] - h[2] + 6 : h[1] + 12) && w[1] > h[1] - h[2] - 46; })());
    if (lost) return { lost };
    // Someone having a hard time can be tapped by their bubble, wherever they're standing
    const low = S.team.find((k) => { const m = at[k.who]; if (!(k.low || k.restless || scenesOf(k).length) || !about(k) || phase() === 'night' || !m || m.px == null) return false; const p = P(m.px, m.py); return near([p[0], p[1] - 62], 26, 60); });
    if (low) return { helper: low };
    if (S.traveler && near(P(travelerX == null ? STOP[0] : travelerX, STOP[1]), 28, 124)) return { traveler: true };
    for (let i = 0; i < S.guests.length; i++) {
      const g = S.guests[i]; if (!g || !g.want) continue;
      const p = guestPos(g); if (Math.abs(w[0] - p[0]) < 30 && w[1] < p[1] + 8 && w[1] > p[1] - 128) return { guest: i };
    }
    const helper = S.team.find((k) => about(k) && phase() !== 'night' && k.job !== 'garden' && helperSpot(k) && near(P(...helperSpot(k)), 16, 66)); if (helper) return { helper };
    if (S.cart && !S.cart.back) { const p = P(CART[0], CART[1]); if (w[0] > p[0] - 105 && w[0] < p[0] + 65 && w[1] < p[1] + 10 && w[1] > p[1] - 100) return { cart: true }; }
    // "Ready" bubbles float above everything, so they win over whatever is behind them
    const full = S.objs.find((o) => { if (!o.jobs || !doneJobs(o).length) return false; const p = centre(o), y = p[1] - look(o).tall; return Math.abs(w[0] - p[0]) < 28 && w[1] < y + 6 && w[1] > y - 48; });
    if (full) return { obj: full };
    const body = S.objs.filter((o) => o.type !== 'plot').sort((a, b) => depth(b) - depth(a)).find((o) => covers(o.type, o.x, o.y, w, o));
    if (body) return { obj: body };
    const o = plotAt(w); if (o) return { obj: o };
    if (millPlot() && near(P(WATERMILL.x + 1, WATERMILL.y + 1), 70, 90)) return { mill: true };
    const t = toTile(w[0], w[1]);
    const r = REGIONS.find((k) => !S.land.includes(k.id) && t[0] >= k.x && t[0] < k.x + 7 && t[1] >= k.y && t[1] < k.y + 7);
    return r ? { land: r } : {};
  }
  function tap(w) {
    if (ghost) { moveGhost(w); return; }
    const h = hit(w);
    if (h.guest != null) { const p = guestPos(S.guests[h.guest]); openSheet('guest', h.guest, p); return; }
    if (h.traveler) { openSheet('traveler', null, P(STOP[0], STOP[1])); return; }
    if (h.mill) { openSheet('mill', null, P(WATERMILL.x + 1, WATERMILL.y + 1)); return; }
    if (h.lost) { finding(h.lost); return; }
    if (h.helper) { visit(h.helper); return; }
    if (h.cart) { openSheet('cart', null, P(CART[0], CART[1])); return; }
    if (h.land) { openSheet('land', h.land.id, P(h.land.x + 3.5, h.land.y + 3.5)); return; }
    const o = h.obj;
    if (!o) { closeSheet(); return; }
    squash[o.id] = now();
    if (o.type === 'plot') {
      if (harvest(o)) return;
      if (!o.crop) { if (brush && sheet) plant(o, brush); else openSheet('seeds', o, centre(o), 110); return; }
      openSheet('growing', o, centre(o)); return;
    }
    if (o.jobs) { if (!collect(o) || (sheet && sheet.arg === o)) openSheet('kitchen', o, centre(o)); return; }
    openSheet('decor', o, centre(o));
  }
  function moveGhost(w) {
    const s = sizeOf(ghost.type), t = toTile(w[0], w[1]);
    const x = Math.round(t[0] - s[0] / 2), y = Math.round(t[1] - s[1] / 2);
    if (x !== ghost.x || y !== ghost.y) { ghost.x = Math.max(0, Math.min(21 - s[0], x)); ghost.y = Math.max(0, Math.min(14 - s[1], y)); placingBar(); }
  }
  function swipe(w) {
    const o = plotAt(w); if (!o) return;
    if (drag.mode === 'pick') harvest(o);
    else if (drag.mode === 'plant' && brush && !o.crop) { plant(o, brush); if (!S.objs.some((k) => k.type === 'plot' && !k.crop)) closeSheet(); }
  }
  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId); V.tx = null;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) { const f = [...fingers.values()]; pinch = Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]); drag = null; return; }
    if (fingers.size > 2) return;
    const w = toWorld(e.clientX, e.clientY), h = ghost ? {} : hit(w), o = h.obj && h.obj.type === 'plot' ? h.obj : null;
    let mode = 'pan';
    if (ghost) { const s = sizeOf(ghost.type), t = toTile(w[0], w[1]); if (t[0] > ghost.x - 0.6 && t[0] < ghost.x + s[0] + 0.6 && t[1] > ghost.y - 0.6 && t[1] < ghost.y + s[1] + 0.6) mode = 'ghost'; }
    else if (o && ripe(o)) mode = 'pick';
    else if (o && !o.crop && brush) mode = 'plant';
    drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, mode, moved: false };
    if (mode === 'pick' || mode === 'plant') { drag.moved = true; swipe(w); }
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size === 2) {
      const f = [...fingers.values()], d = Math.hypot(f[0][0] - f[1][0], f[0][1] - f[1][1]);
      if (pinch) zoomAt((f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2, d / pinch);
      pinch = d; return;
    }
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 8) drag.moved = true;
    if (drag.moved) {
      if (drag.mode === 'pan') { V.x -= (e.clientX - drag.x) / V.z; V.y -= (e.clientY - drag.y) / V.z; clampView(); }
      else if (drag.mode === 'ghost') moveGhost(toWorld(e.clientX, e.clientY));
      else { // fill in fast swipes
        const n = Math.ceil(Math.hypot(e.clientX - drag.x, e.clientY - drag.y) / 10);
        for (let i = 1; i <= n; i++) swipe(toWorld(drag.x + (e.clientX - drag.x) * i / n, drag.y + (e.clientY - drag.y) * i / n));
      }
    }
    drag.x = e.clientX; drag.y = e.clientY;
  });
  const lift = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    pinch = 0;
    if (drag && !drag.moved && e.type === 'pointerup') tap(toWorld(e.clientX, e.clientY));
    drag = null;
  };
  canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * 0.004)); }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (!$('modal').hidden) { if (!$('modal-card').querySelector('[data-finding]')) closeModal(); } else if (ghost) { ghost = null; placingBar(); } else closeSheet(); return; }
    if (document.activeElement !== canvas && document.activeElement !== document.body) return;
    const step = 50 / V.z, k = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (k) { V.tx = null; V.x += k[0]; V.y += k[1]; clampView(); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') zoomAt(V.w / 2, V.h / 2, 1.15);
    else if (e.key === '-') zoomAt(V.w / 2, V.h / 2, 1 / 1.15);
  });

  // ---------- Drawing the town ----------
  const depth = (o) => { const s = sizeOf(o.type); return o.x + o.y + (s[0] + s[1]) / 2; };
  // Wild trees on land that isn't yours yet, and beyond the edges
  const WILD = [];
  for (let x = -9; x < 30; x++) for (let y = -9; y < 14; y++) {
    const inside = x >= 0 && x < 21 && y >= 0;
    // Keep clear of the signs and of the edge of the first garden
    if (inside && ((Math.abs(x % 7 - 3) < 2 && Math.abs(y % 7 - 3) < 3) || (y > 6 && x > 12 && x < 16))) continue;
    const kind = Scene.rnd(y, x);
    if (Scene.rnd(x, y) < (inside ? 0.17 : 0.24)) WILD.push({ type: kind < 0.62 ? 'pine' : kind < 0.82 ? 'blossom' : 'persimmon', x, y, region: inside ? REGIONS.find((r) => x >= r.x && x < r.x + 7 && y >= r.y && y < r.y + 7).id : null });
  }
  function squashOf(id) {
    const t = (now() - (squash[id] || 0)) / 380;
    return t > 1 || still ? 0 : Math.sin(t * Math.PI * 3) * 0.09 * (1 - t);
  }
  function working(o) { return o.jobs && o.jobs.find((j) => j.start <= now() && j.end > now()); }
  function drawObj(c, o, t) {
    const p = centre(o), job = working(o);
    if (o.type === 'plot') {
      const f = o.crop ? (now() - o.t0) / (CROPS[o.crop].secs * 1000) : 0;
      Scene.plot(c, o.crop || null, f >= 1 ? 3 : f > 0.55 ? 2 : f > 0.2 ? 1 : 0, o.x, o.y, squashOf(o.id) + (f >= 1 && !still ? Math.sin(t * 5 + o.id) * 0.02 : 0));
      return;
    }
    const beat = job && !still ? Math.sin(t * 9) * 0.016 : 0, sq = squashOf(o.id) + beat;
    if (o.type === 'shop') {
      Scene.building(c, 'shop', [3, 3], o.x, o.y, sq);
      const cook2 = S.team.find((w) => w.job === 'shop'), bob = still ? 0 : Math.sin(t * (job ? 9 : 2.2)) * 1.6;
      const e = P(o.x + (cook2 ? 1 : 1.45), o.y + 2.72, 59);
      pic(c, 'eun', e[0], e[1] + bob, 50);
      if (cook2) { const q = P(o.x + 2, o.y + 2.72, 59); pic(c, cook2.who, q[0], q[1] - bob, 48); }
      Scene.building(c, 'shopFront', [3, 3], o.x, o.y, sq);
      return;
    }
    Scene.building(c, o.type, sizeOf(o.type), o.x, o.y, sq);
    if (o.type === 'shaver') { // the crank wheel
      const x = p[0] + 40, y = p[1] - 62, a = job && !still ? t * 7 : 0.6;
      Scene.oval(c, x, y, 12, 20, null, 6.5); Scene.oval(c, x, y, 12, 20, null, 3, '#f6c445');
      for (let i = 0; i < 2; i++) { const q = a + i * Math.PI / 2; Scene.line(c, [[x - Math.cos(q) * 11, y - Math.sin(q) * 19], [x + Math.cos(q) * 11, y + Math.sin(q) * 19]], 3, Scene.INK); }
      const hx = x + Math.cos(a) * 11, hy = y + Math.sin(a) * 19; Scene.line(c, [[hx, hy], [hx + 11, hy + 4]], 8, Scene.INK); Scene.line(c, [[hx, hy], [hx + 11, hy + 4]], 4, '#e84a8a');
      if (job && !still) for (let i = 0; i < 5; i++) { const k = (t * 1.6 + i / 5) % 1; Scene.oval(c, p[0] + Math.sin(i * 9) * 16, p[1] - 34 + k * 22, 2.6, 2.6, '#fff', 1, '#9cc3ea'); }
    }
    if (o.type === 'pot' && !still) for (let i = 0; i < 3; i++) {
      const k = (t * (job ? 0.6 : 0.25) + i / 3) % 1; c.globalAlpha = (1 - k) * (job ? 0.8 : 0.45);
      Scene.oval(c, p[0] - 6 + Math.sin(k * 6 + i * 2) * 7, p[1] - 52 - k * 46, 5 + k * 9, 5 + k * 9, '#fff', 0); c.globalAlpha = 1;
    }
    if (o.type === 'mortar') { // the mallet
      const k = job && !still ? Math.abs(Math.sin(t * 5)) : 0.75, x = p[0] - 2, y = p[1] - 42 - k * 26;
      Scene.patch(c, 'mallet', 80, 52, 58, 30, x, y, (m) => { Scene.line(m, [[0, 0], [-46, -12]], 9, Scene.INK); Scene.line(m, [[0, 0], [-46, -12]], Scene.felt ? 5.5 : 4.5, '#d99a4e'); Scene.rrect(m, -11, -15, 22, 24, 5, '#b57a45', 2.5); });
    }
  }
  function ring(c, x, y, f) {
    Scene.patch(c, 'ring', 36, 38, 18, 18, x, y, (k) => Scene.oval(k, 0, 0, 13.5, 13.5, '#fffdf8', 2.4));
    c.beginPath(); c.moveTo(x, y); c.arc(x, y, 10, -Math.PI / 2, -Math.PI / 2 + f * Math.PI * 2); c.closePath(); c.fillStyle = '#e84a8a'; c.fill();
  }

  let last = 0, tick = 0, millTurn = 0;
  let lastTick = 0;
  function frame(ms) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (ms - last) / 1000 || 0), t = ms / 1000; last = ms;
    if (ms - tick > 200) {
      tick = ms; const secs = Math.min(1, (ms - lastTick) / 1000); lastTick = ms; runDay(secs); runGuests(secs); runTraveler(); runCare(); runTeam(); payGoal(); renderSheet(); hud();
      if (levelUps.length && $('modal').hidden) { closeSheet(); showLevelUp(levelUps.shift()); }
    }
    if (V.tx != null) {
      const k = Math.min(1, dt * 9); V.x += (V.tx - V.x) * k; V.y += (V.ty - V.y) * k; clampView();
      if (Math.abs(V.tx - V.x) + Math.abs(V.ty - V.y) < 1) V.tx = null;
    }
    const c = ctx, view = [...toWorld(0, 0), ...toWorld(V.w, V.h)];
    c.setTransform(V.dpr * V.z, 0, 0, V.dpr * V.z, (V.w / 2 - V.x * V.z) * V.dpr, (V.h / 2 - V.y * V.z) * V.dpr);
    c.lineJoin = c.lineCap = 'round';
    Scene.ground(c, view, REGIONS, S.land, t, still);

    const seen = (p, r, up) => p[0] > view[0] - r && p[0] < view[2] + r && p[1] > view[1] - r && p[1] < view[3] + (up || r);
    if (ghost) S.land.forEach((id) => { // show the grid while placing
      const r = REGIONS.find((k) => k.id === id);
      for (let i = 0; i <= 7; i++) { Scene.line(c, [P(r.x + i, r.y), P(r.x + i, r.y + 7)], 1.2, 'rgba(21,17,15,.22)'); Scene.line(c, [P(r.x, r.y + i), P(r.x + 7, r.y + i)], 1.2, 'rgba(21,17,15,.22)'); }
    });
    // Flat things first, then everything tall from back to front
    S.objs.filter((o) => o.type === 'plot' && !(ghost && ghost.moving === o)).sort((a, b) => depth(a) - depth(b)).forEach((o) => { if (seen(centre(o), 80)) drawObj(c, o, t); });
    const tall = S.objs.filter((o) => o.type !== 'plot' && !o.water && !(ghost && ghost.moving === o)).concat(WILD.filter((w) => !w.region || !S.land.includes(w.region)));
    const mill = S.objs.find((o) => o.water);
    S.team.forEach((w) => { if (mill && w.job === 'millstone') return; const q = helperSpot(w), m = at[w.who] || {}; if (q) tall.push({ helper: w, d: (m.px == null ? q[0] + q[1] : m.px + m.py) }); });
    const deep = (o) => (o.helper ? o.d : depth(o));
    tall.sort((a, b) => deep(a) - deep(b)).forEach((o) => {
      if (o.helper) { drawHelper(c, o.helper, t, dt); return; }
      if (!seen(centre(o), 150, 220)) return;
      if (o.id) drawObj(c, o, t); else Scene.building(c, o.type, [1, 1], o.x, o.y);
    });

    // Signs on land for sale
    REGIONS.forEach((r) => {
      if (S.land.includes(r.id)) return;
      const p = P(r.x + 3.5, r.y + 3.5), low = S.level < r.level;
      Scene.line(c, [[p[0], p[1]], [p[0], p[1] - 30]], 8); Scene.line(c, [[p[0], p[1]], [p[0], p[1] - 30]], 4, '#8f5a34');
      Scene.patch(c, 'sign-' + low, 112, 50, 56, 72, p[0], p[1], (k) => Scene.rrect(k, -50, -66, 100, 38, 9, low ? '#e9e2d6' : '#fffdf8', 3.5));
      if (low) label2(c, 'Level ' + r.level, p[0], p[1] - 46, 17);
      else { pic(c, 'coin', p[0] - 24, p[1] - 47, 26); label2(c, r.cost, p[0] + 14, p[1] - 46, 19); }
    });

    BUSHES.forEach((b) => drawBush(c, b, t));
    drawRoad(c, t, dt);
    if (mill) { // out on the river, in front of the road
      millTurn += still ? 0 : dt * (working(mill) ? 2.6 : 0.7);
      Scene.watermill(c, mill.x, mill.y, -millTurn, still ? 0 : t, squashOf(mill.id));
      const w = S.team.find((k) => k.job === 'millstone'); if (w) drawHelper(c, w, t, dt);
    } else if (millPlot()) {
      const m = WATERMILL, p = P(m.x + 1, m.y + 1);
      [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([a, b]) => { const q = P(m.x + a, m.y + b); Scene.line(c, [q, [q[0], q[1] - 20]], 9); Scene.line(c, [q, [q[0], q[1] - 20]], 5, '#b57a45'); });
      Scene.line(c, [[p[0], p[1] + 6], [p[0], p[1] - 26]], 8); Scene.line(c, [[p[0], p[1] + 6], [p[0], p[1] - 26]], 4, '#8f5a34');
      Scene.patch(c, 'sign-mill', 92, 62, 46, 80, p[0], p[1], (k) => Scene.rrect(k, -40, -74, 80, 50, 9, '#fffdf8', 3.5)); Scene.wheel(c, p[0], p[1] - 49, 15, still ? 0.2 : t * 0.8);
    }
    if (ghost) {
      const s = sizeOf(ghost.type), ok = fits(ghost.type, ghost.x, ghost.y, ghost.moving);
      Scene.diamond(c, ghost.x, ghost.y, ghost.x + s[0], ghost.y + s[1], ok ? 'rgba(120,220,90,.75)' : 'rgba(232,60,90,.7)');
      c.globalAlpha = 0.85; const o = Object.assign({ id: -1, jobs: null }, { type: ghost.type, x: ghost.x, y: ghost.y }); drawObj(c, o, t); c.globalAlpha = 1;
    }
    drawSides(c); daylight(c, view); drawMissing(c, t); drawBubbles(c, t); drawEffects(c, dt);
  }
  function label2(c, text, x, y, size) { c.font = '700 ' + size + 'px Fredoka, Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = Scene.INK; c.fillText(text, x, y); }

  function drawRoad(c, t, dt) {
    let travelerDraw = null; // nearest to us, so drawn last
    leaving = leaving.filter((g) => g.x > -14);
    leaving.forEach((g) => {
      if (g.happy && now() - g.happy < 700) { const p = P(g.x, GUEST_Y); Scene.person(c, g.who, p[0], p[1] - (still ? 0 : Math.abs(Math.sin((now() - g.happy) / 110)) * 12), t, false); }
      else { g.x -= dt * 1.9; const p = P(g.x, g.y || GUEST_Y + 0.7); Scene.person(c, g.who, p[0], p[1], t, true, g.extra); }
      const p = P(g.x, GUEST_Y + (now() - g.happy < 700 ? 0 : 0.7)); if (g.bowl) pic(c, g.bowl, p[0] - 17, p[1] - 20, 26);
    });
    if (S.traveler) {
      if (travelerX == null) travelerX = STOP[0];
      const go = travelerX > STOP[0] + 0.03; if (go) travelerX -= Math.min(travelerX - STOP[0], dt * 2.4);
      const p = P(travelerX, STOP[1]); travelerDraw = () => Scene.person(c, S.traveler.who, p[0], p[1], t, go, 'bundle');
    }
    S.guests.slice().reverse().forEach((g) => {
      if (!g || !g.want) return;
      const goal = seatX(S.guests.indexOf(g));
      if (walkers[g.id] == null) walkers[g.id] = goal;
      const far = walkers[g.id] - goal, go = Math.abs(far) > 0.03;
      if (go) walkers[g.id] -= Math.sign(far) * Math.min(Math.abs(far), dt * 2.6);
      const p = P(walkers[g.id], GUEST_Y); Scene.person(c, g.who, p[0], p[1], t, go);
    });
    if (S.level >= 3 && S.cart) (() => {
      const away = (now() - cartLeft) / 1000, left = S.cart.back ? (S.cart.back - now()) / 1000 : 0;
      let x = CART[0];
      if (S.cart.back) { if (cartLeft && away < 12) x = CART[0] + away * 2.4; else if (left < 5) x = CART[0] + left * 2.4; else return; }
      const y = CART[1], p = P(x, y), roll = S.cart.back && !still ? Math.sin(t * 14) * 1.5 : 0;
      Scene.person(c, 'jang', p[0] - 82, p[1] - 16, t, !!S.cart.back);
      c.save(); c.translate(p[0], p[1] + roll); cartArt(c); c.restore();
    })();
    if (travelerDraw) travelerDraw();
  }
  function cartArt(c) { Scene.cart(c); S.cart.crates.forEach((k, i) => { if (k.full) pic(c, k.g, [2, 20, 40][i], [-66, -58, -62][i], 26); }); }

  // Light over the whole town: warm at dawn and dusk, blue at night, with the windows lit
  const SKY = [[0, [255, 226, 196]], [0.1, [255, 255, 255]], [0.66, [255, 255, 255]], [DAY.dusk + 0.05, [255, 190, 150]], [DAY.night + 0.02, [112, 122, 190]], [1.01, [92, 102, 172]]];
  function daylight(c, view) {
    const i = Math.max(1, SKY.findIndex((k) => k[0] > S.day)), a = SKY[i - 1], b = SKY[i], f = (S.day - a[0]) / (b[0] - a[0]);
    const rgb = a[1].map((v, k) => Math.round(v + (b[1][k] - v) * f)); if (rgb.every((v) => v > 253)) return;
    c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = 'rgb(' + rgb + ')'; c.fillRect(view[0], view[1], view[2] - view[0], view[3] - view[1]); c.restore();
    const glow = Math.max(0, Math.min(1, (S.day - DAY.dusk) * 9)); if (!glow) return;
    c.save(); c.globalCompositeOperation = 'lighter';
    S.objs.filter((o) => o.type === 'shop' || o.type === 'house' || o.type === 'lantern').forEach((o) => {
      const p = centre(o), y = p[1] - 30, size = o.type === 'lantern' ? 60 : 130, g = c.createRadialGradient(p[0], y, 4, p[0], y, size);
      g.addColorStop(0, 'rgba(255,190,90,' + 0.5 * glow + ')'); g.addColorStop(1, 'rgba(255,170,70,0)'); c.fillStyle = g; c.fillRect(p[0] - size, y - size, size * 2, size * 2);
    });
    c.restore();
  }
  const hideout = (w) => { // where a missing person is: [x, y] of the ground they're on, and how high their bubble floats
    if (w.gone.home) { const o = S.objs.find((k) => k.type === 'house') || S.objs.find((k) => k.type === 'shop'), p = centre(o); return [p[0], p[1], (TALL[o.type] || look(o).tall) + 2]; }
    const b = BUSHES[w.gone.spot], p = P(b[0], b[1]); return [p[0], p[1], 52];
  };
  function drawBush(c, b, t) {
    const p = P(b[0], b[1]), i = BUSHES.indexOf(b), w = S.team.find((k) => k.gone && !k.gone.home && k.gone.spot === i);
    const shake = w && !still ? Math.sin(t * (w.who === 'chilbok' ? 26 : 3)) * 1.6 : 0;
    if (w) Scene.person(c, w.who, p[0] + 4, p[1] + 4, 0, false);
    Scene.bush(c, p[0] + shake, p[1]);
  }
  // A line of thread between people who work beside each other, while you're looking at one of them or moving a building
  function drawSides(c) {
    const moved = ghost && ghost.moving && S.team.find((w) => (ghost.moving.type === 'shop' ? w.job === 'counter' : w.job === (ghost.moving.type === 'plot' ? 'garden' : ghost.moving.type)));
    const w = moved || (sheet && sheet.name === 'person' && mate(sheet.arg)); if (!w || w.gone || w.errand) return;
    const from = P(...workplace(w), 14);
    sideBy(w).filter(about).forEach((k) => {
      const to = P(...workplace(k), 14), good = lifts(k.who, w.who) || lifts(w.who, k.who), mid = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - 26];
      const curve = (width, stroke) => { c.beginPath(); c.moveTo(from[0], from[1]); c.quadraticCurveTo(mid[0], mid[1], to[0], to[1]); c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); };
      curve(8, 'rgba(60,30,24,.35)'); c.setLineDash([10, 9]); curve(5, good ? '#ff8fb5' : '#fffdf8'); c.setLineDash([]);
      pic(c, good ? 'heart' : k.who, mid[0], mid[1] + 13, good ? 26 : 22);
    });
  }
  function drawMissing(c, t) {
    S.team.filter((w) => w.gone).forEach((w) => {
      const h = hideout(w), y = h[1] - h[2] + (still ? 0 : Math.sin(t * 2) * 2), top = bubble(c, h[0], y, 46, 32, '#cfdcf2');
      label2(c, w.who === 'dolsoe' ? 'z z' : '. . .', h[0], top + 15, 19);
    });
  }

  function drawBubbles(c, t) {
    const hop = (i) => (still ? 0 : Math.sin(t * 3.4 + i) * 2.5);
    S.objs.forEach((o) => {
      if (!o.jobs || (ghost && ghost.moving === o)) return;
      const p = centre(o), y = p[1] - look(o).tall, done = doneJobs(o), job = working(o);
      if (done.length) {
        const kinds = [...new Set(done.map((j) => j.out))], w = 18 + kinds.length * 32, top = bubble(c, p[0], y + 6 + hop(o.id), w, 40, '#dff6cd');
        kinds.forEach((g, i) => pic(c, g, p[0] - (kinds.length - 1) * 16 + i * 32, top + 20, 32));
        if (done.length > 1) label(c, done.length, p[0] + w / 2 - 2, top + 38, 15);
      } else if (job) ring(c, p[0], y - 4, (now() - job.start) / (job.end - job.start));
    });
    S.guests.forEach((g, i) => {
      if (!g || !g.want) return;
      const p = guestPos(g), list = Object.keys(g.want), ok = ready(g), w = 12 + list.length * 36, cross = !ok && g.left < 60, y = p[1] - 72 * (g.who === 'jang' ? 1.18 : 1) + (ok ? hop(i) : 0);
      const top = bubble(c, p[0] + (cross && !still ? Math.sin(t * 22) * 1.2 : 0), y, w, 42, ok ? '#dff6cd' : cross ? '#ffc9b8' : g.poor ? '#e6e0f5' : '#fffdf8');
      list.forEach((b, k) => { const x = p[0] - (list.length - 1) * 18 + k * 36; pic(c, b, x, top + 21, 36); if (g.want[b] > 1) label(c, '×' + g.want[b], x + 13, top + 34, 14); });
      if (ok) { Scene.oval(c, p[0] + w / 2, top + 2, 10, 10, '#4fae3f', 2.5); Scene.line(c, [[p[0] + w / 2 - 4, top + 2], [p[0] + w / 2 - 1, top + 6], [p[0] + w / 2 + 5, top - 2]], 3, '#fff'); }
    });
    if (S.cart && !S.cart.back && S.level >= 3) {
      const p = P(CART[0], CART[1]), top = bubble(c, p[0] + 16, p[1] - 78, 116, 38);
      S.cart.crates.forEach((k, i) => { const x = p[0] - 20 + i * 36; c.globalAlpha = k.full ? 0.35 : 1; pic(c, k.g, x, top + 19, 30); c.globalAlpha = 1; if (!k.full && have(k.g) >= k.n) Scene.oval(c, x + 11, top + 6, 5, 5, '#4fae3f', 2); });
    }
    if (S.traveler) {
      const p = P(travelerX == null ? STOP[0] : travelerX, STOP[1]), top = bubble(c, p[0], p[1] - 70 + hop(3), 44, 38, S.traveler.learned ? '#dff6cd' : '#ffe9a8');
      if (S.traveler.learned) pic(c, JOBS[S.traveler.learned.job].icon, p[0], top + 19, 30); else pic(c, 'hammer', p[0], top + 19, 30);
    }
    // The arrow for Eun's goal
    const g = GOALS[S.goal];
    if (g && !cheer && !goalDone(g) && !sheet && !ghost && $('modal').hidden) {
      const at = goalPoint(g);
      if (at && at !== 'build') {
        const y = at[1] - 10 - (still ? 0 : Math.abs(Math.sin(t * 4)) * 12), x = at[0];
        Scene.patch(c, 'arrow', 46, 56, 23, 48, x, y, (k) => Scene.poly(k, [[0, 0], [-17, -20], [-7, -20], [-7, -42], [7, -42], [7, -20], [17, -20]], '#ffde59', 3.5));
      }
    }
  }
  function drawEffects(c, dt) {
    bits = bits.filter((b) => (b.t += dt) < 0.9);
    bits.forEach((b) => { b.vy += 520 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = 1 - b.t / 0.9; Scene.oval(c, b.x, b.y, b.r, b.r, b.c, 1.5); });
    c.globalAlpha = 1;
    pops = pops.filter((p) => (p.t += dt) < 1.2);
    pops.forEach((p) => { c.globalAlpha = Math.min(1, (1.2 - p.t) * 2.5); const y = p.y - p.t * 36; label(c, p.text, p.x - 12, y, 22); if (p.icon) pic(c, p.icon, p.x + 20, y, 28); });
    c.globalAlpha = 1;
  }

  // ---------- Start ----------
  function home() { const small = V.w < 700; V.z = small ? Math.max(0.7, V.w / 540) : Math.min(1.35, V.h / 600); V.x = -30; V.y = small ? 430 : 445; V.tx = null; clampView(); }
  function welcome() {
    openModal('<div class="art">' + img('junho') + img('bowl_redbean') + img('eun') + '</div><h2 id="modal-title">Rosy Bingsoo Town</h2>' +
      '<p>Grow the toppings, shave the ice, serve the neighbours, and build a little town around the shop.</p><button type="button" class="btn btn-go" data-do="modal-close">Open the shop</button>');
  }
  function hang() {
    document.querySelectorAll('[data-pic]').forEach((e) => { if (e.tagName === 'IMG') e.src = Scene.uri(e.dataset.pic); else e.style.backgroundImage = 'url("' + Scene.uri(e.dataset.pic).replace(/'/g, '%27') + '")'; });
    document.querySelectorAll('img[data-art]').forEach((e) => { e.src = Scene.uri(e.dataset.art, e.dataset.look); });
  }
  // Put the whole game, page and all, in the look this town has chosen
  function dress() {
    const look = S.felt && S.look === 'felt' ? 'felt' : 'ink';
    return Scene.setLook(look).then((on) => { if (on) { document.documentElement.classList.toggle('felt', look === 'felt'); hang(); sheetSig = ''; renderSheet(); } return on; });
  }
  hang();
  window.addEventListener('resize', resize);
  resize(); home(); hud();
  if (Cloud.on) {
    openModal('<div class="art" data-finding>' + img('eun') + '</div><h2 id="modal-title">Finding your town…</h2>');
    Cloud.start();
  } else if (!S.welcomed) welcome();
  dress().then(() => requestAnimationFrame(frame));
  if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 14px Fredoka'), document.fonts.load('700 10px Gaegu')]).then(Scene.clearSprites, () => {});

  // For automated tests only
  window.__town = { theftSize, planDay, sideBy: (who) => sideBy(mate(who)).map((k) => k.who), morning, reach, pace: (who) => pace(mate(who)), lifter: (who) => (lifter(mate(who)) || {}).who, newGuest, serve, finding: (who) => finding(mate(who)), get state() { return S; }, view: V, toScreen, centre, guestPos, P };
})();
