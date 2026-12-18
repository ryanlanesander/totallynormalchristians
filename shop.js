/* The coin shop: unlockable issues of the series and website skins. */
(() => {
  'use strict';
  const { wallet, saveWallet, spend, svgUse, toast, applySkin, $ } = window.TNC;

  // ---------- Issues ----------
  const ISSUES = [
    {
      id: 'issue-1', no: 1, cost: 0, // free to read
      refund: 100, // what Issue 1 used to cost; repaid once to anyone who bought it
      title: 'Patience at the Puddle',
      cover: 'p-eun',
      blurb: 'Eun is one crack of the pepper mill away from the feather of her dreams. Then Junho shows up.',
      // Read on WEBTOON for now. Later this can point to pages hosted on this site.
      link: 'https://www.webtoons.com/en/canvas/totally-normal-christians/patience-at-the-puddle-cute-lil-birdy-one/viewer?title_no=1029581&episode_no=2&readingLanguageCode=en',
      linkLabel: 'Read it on WEBTOON'
    },
    {
      id: 'issue-2', no: 2, cost: 200,
      title: 'Sharing a Sandwich',
      cover: 'p-junho',
      blurb: 'One sandwich. Two kind kids. Three thousand seven hundred and sixty-four hungry neighbours.'
    },
    {
      id: 'issue-3', no: 3, cost: 300,
      title: 'Perpetual Cat Power in the Ice Shaver',
      cover: 'bingsoo',
      blurb: 'How does the ice shaver at the bingsoo shop actually work? Eun knows. Junho is about to find out.'
    }
  ];

  // Issues that became free: give back what early players paid, once.
  ISSUES.forEach((iss) => {
    if (iss.refund && wallet.unlocked.includes(iss.id) && !wallet.refunded.includes(iss.id)) {
      wallet.coins += iss.refund;
      wallet.refunded.push(iss.id);
      saveWallet();
    }
  });
  const isUnlocked = (iss) => iss.cost === 0 || wallet.unlocked.includes(iss.id);

  function renderIssues() {
    const grid = document.getElementById('issue-grid');
    if (!grid) return;
    grid.innerHTML = '';
    ISSUES.forEach((iss) => {
      const unlocked = isUnlocked(iss);
      const card = document.createElement('article');
      card.className = 'issue' + (unlocked ? '' : ' locked');
      const short = iss.cost - wallet.coins;
      const soon = !iss.link;
      const unlockedBody = iss.link
        ? '<p>' + iss.blurb + '</p>' +
          '<a class="btn btn-primary" href="' + iss.link + '" target="_blank" rel="noopener">' + iss.linkLabel + ' ↗</a>'
        : '<p>' + iss.blurb + '</p><p><b>Unlocked!</b> This issue is coming soon, and it will be ready to read here as soon as it’s finished.</p>' +
          '<span class="badge">✓ Unlocked</span>';
      card.innerHTML =
        '<div class="issue-cover">' +
          '<span class="issue-no">Issue #' + iss.no + '</span>' +
          svgUse(iss.cover, 'cover-art') +
          (unlocked ? '' : '<div class="lock"><span>🔒 Locked</span></div>') +
        '</div>' +
        '<div class="issue-body">' +
          '<h3>' + iss.title + '</h3>' +
          (soon ? '<span class="soon">Coming soon</span>' : '<span class="soon out">Out now' + (iss.cost === 0 ? ' · Free' : '') + '</span>') +
          (unlocked
            ? unlockedBody
            : '<p>' + (short > 0 ? 'You need ' + short + ' more coins.' : 'You have enough coins!') + '</p>' +
              '<button type="button" class="btn btn-primary" data-unlock="' + iss.id + '"' + (short > 0 ? ' disabled' : '') + '>' +
                'Unlock for ' + svgUse('coin', '') + ' ' + iss.cost + '</button>') +
        '</div>';
      grid.appendChild(card);
    });
  }

  function unlockIssue(id) {
    const iss = ISSUES.find((i) => i.id === id);
    if (!iss || isUnlocked(iss)) return;
    if (wallet.coins < iss.cost) { toast('Not enough coins yet. Win a game!'); return; }
    wallet.unlocked.push(id);
    spend(iss.cost);
    toast('Issue #' + iss.no + ' unlocked! 🎉');
  }

  // ---------- Skins ----------
  const SKINS = [
    { id: 'sunny', name: 'Sunny Shop', cost: 0, blurb: 'The original: a sunny yellow sky and a blue table.' },
    { id: 'lavender', name: 'Lavender Eun', cost: 75, blurb: 'A lilac sky, a purple table and pink-trimmed cards.' },
    { id: 'junho', name: 'Junho Blue', cost: 75, blurb: 'Sky blue and navy, with headband stripes on the card backs.' },
    { id: 'rosy', name: 'Rosy Bingsoo', cost: 100, blurb: 'Strawberry pink everywhere, with red-bean card backs.' },
    { id: 'night', name: 'Night Market', cost: 150, blurb: 'An evening sky, lantern gold and starry card backs.' }
  ];
  let previewing = null;

  function renderSkins() {
    const grid = document.getElementById('skin-grid');
    if (!grid) return;
    grid.innerHTML = '';
    SKINS.forEach((s) => {
      const owned = wallet.skins.includes(s.id);
      const active = wallet.skin === s.id;
      const short = s.cost - wallet.coins;
      const card = document.createElement('article');
      card.className = 'skin' + (active ? ' active' : '');
      card.dataset.skin = s.id;
      let actions;
      if (active) {
        actions = '<span class="badge">✓ In use</span>';
      } else if (owned) {
        actions = '<button type="button" class="btn btn-primary" data-skin-use="' + s.id + '">Use this skin</button>';
      } else {
        actions =
          '<button type="button" class="btn btn-primary" data-skin-buy="' + s.id + '"' + (short > 0 ? ' disabled' : '') + '>' +
            'Unlock for ' + svgUse('coin', '') + ' ' + s.cost + '</button>' +
          '<button type="button" class="btn" data-skin-preview="' + s.id + '" aria-pressed="' + (previewing === s.id) + '">' +
            (previewing === s.id ? 'Stop preview' : 'Preview') + '</button>';
      }
      card.innerHTML =
        '<div class="swatch" aria-hidden="true"><span class="sw-sky"></span><span class="sw-table"><i></i><i></i><i class="sw-back"></i></span></div>' +
        '<div class="skin-body">' +
          '<h3>' + s.name + (s.cost === 0 ? ' <span class="soon out">Free</span>' : '') + '</h3>' +
          '<p>' + s.blurb + '</p>' +
          (!owned && short > 0 ? '<p class="need">You need ' + short + ' more coins.</p>' : '') +
          '<div class="skin-actions">' + actions + '</div>' +
        '</div>';
      grid.appendChild(card);
    });
  }

  function useSkin(id) {
    if (!wallet.skins.includes(id)) return;
    previewing = null;
    wallet.skin = id;
    applySkin(id);
    saveWallet();
    toast(SKINS.find((s) => s.id === id).name + ' is on! ✨');
  }

  function buySkin(id) {
    const s = SKINS.find((k) => k.id === id);
    if (!s || wallet.skins.includes(id)) return;
    if (wallet.coins < s.cost) { toast('Not enough coins yet. Win a game!'); return; }
    wallet.skins.push(id);
    spend(s.cost);
    useSkin(id);
  }

  function preview(id) {
    if (previewing === id) {
      previewing = null;
      applySkin(wallet.skin);
    } else {
      previewing = id;
      applySkin(id);
      toast('Previewing ' + SKINS.find((s) => s.id === id).name + '. Unlock it to keep it!');
    }
    renderSkins();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-unlock], [data-skin-use], [data-skin-buy], [data-skin-preview]');
    if (!b) return;
    if (b.dataset.unlock) unlockIssue(b.dataset.unlock);
    else if (b.dataset.skinUse) useSkin(b.dataset.skinUse);
    else if (b.dataset.skinBuy) buySkin(b.dataset.skinBuy);
    else if (b.dataset.skinPreview) preview(b.dataset.skinPreview);
  });

  window.TNC.onWalletChange(() => { renderIssues(); renderSkins(); });
  renderIssues();
  renderSkins();
})();
