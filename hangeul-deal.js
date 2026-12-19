/* Hangeul Solitaire: the word list and deterministic deals.
   Used by the site (window.TNC_HANGEUL) and by tools/find-hangeul-deals.js (Node).

   Each word lists its syllable blocks, the romanization of each block as it is
   pronounced in the word (Revised Romanization), the whole-word romanization and
   an English meaning. */
(function (root) {
  'use strict';

  const WORDS = [
    { ko: '하나님', syl: ['ha', 'na', 'nim'], rom: 'hananim', en: 'God' },
    { ko: '예수님', syl: ['ye', 'su', 'nim'], rom: 'yesunim', en: 'Jesus' },
    { ko: '사랑', syl: ['sa', 'rang'], rom: 'sarang', en: 'love' },
    { ko: '기도', syl: ['gi', 'do'], rom: 'gido', en: 'prayer' },
    { ko: '교회', syl: ['gyo', 'hoe'], rom: 'gyohoe', en: 'church' },
    { ko: '성경', syl: ['seong', 'gyeong'], rom: 'seonggyeong', en: 'the Bible' },
    { ko: '은혜', syl: ['eun', 'hye'], rom: 'eunhye', en: 'grace' },
    { ko: '평화', syl: ['pyeong', 'hwa'], rom: 'pyeonghwa', en: 'peace' },
    { ko: '축복', syl: ['chuk', 'bok'], rom: 'chukbok', en: 'blessing' },
    { ko: '믿음', syl: ['mi', 'deum'], rom: 'mideum', en: 'faith' },
    { ko: '소망', syl: ['so', 'mang'], rom: 'somang', en: 'hope' },
    { ko: '감사', syl: ['gam', 'sa'], rom: 'gamsa', en: 'thanks' },
    { ko: '친구', syl: ['chin', 'gu'], rom: 'chingu', en: 'friend' },
    { ko: '가족', syl: ['ga', 'jok'], rom: 'gajok', en: 'family' },
    { ko: '빙수', syl: ['bing', 'su'], rom: 'bingsu', en: 'bingsoo (shaved ice)' },
    { ko: '딸기', syl: ['ttal', 'gi'], rom: 'ttalgi', en: 'strawberry' },
    { ko: '망고', syl: ['mang', 'go'], rom: 'manggo', en: 'mango' },
    { ko: '고양이', syl: ['go', 'yang', 'i'], rom: 'goyangi', en: 'cat' },
    { ko: '기쁨', syl: ['gi', 'ppeum'], rom: 'gippeum', en: 'joy' },
    { ko: '천국', syl: ['cheon', 'guk'], rom: 'cheonguk', en: 'heaven' },
    { ko: '십자가', syl: ['sip', 'ja', 'ga'], rom: 'sipjaga', en: 'the cross' },
    { ko: '안녕하세요', syl: ['an', 'nyeong', 'ha', 'se', 'yo'], rom: 'annyeonghaseyo', en: 'hello' },
    { ko: '감사합니다', syl: ['gam', 'sa', 'ham', 'ni', 'da'], rom: 'gamsahamnida', en: 'thank you' },
    { ko: '아멘', syl: ['a', 'men'], rom: 'amen', en: 'amen' },
    { ko: '할렐루야', syl: ['hal', 'lel', 'lu', 'ya'], rom: 'hallelluya', en: 'hallelujah' },
    { ko: '성령', syl: ['seong', 'nyeong'], rom: 'seongnyeong', en: 'the Holy Spirit' },
    { ko: '준호', syl: ['jun', 'ho'], rom: 'junho', en: 'Junho' },
    { ko: '마음', syl: ['ma', 'eum'], rom: 'maeum', en: 'heart' },
    { ko: '행복', syl: ['haeng', 'bok'], rom: 'haengbok', en: 'happiness' },
    { ko: '선물', syl: ['seon', 'mul'], rom: 'seonmul', en: 'gift' },
    { ko: '용서', syl: ['yong', 'seo'], rom: 'yongseo', en: 'forgiveness' },
    { ko: '노래', syl: ['no', 'rae'], rom: 'norae', en: 'song' },
    { ko: '찬양', syl: ['cha', 'nyang'], rom: 'chanyang', en: 'praise' },
    { ko: '성탄절', syl: ['seong', 'tan', 'jeol'], rom: 'seongtanjeol', en: 'Christmas' },
    { ko: '부활절', syl: ['bu', 'hwal', 'jeol'], rom: 'buhwaljeol', en: 'Easter' },
    { ko: '천사', syl: ['cheon', 'sa'], rom: 'cheonsa', en: 'angel' },
    { ko: '목자', syl: ['mok', 'ja'], rom: 'mokja', en: 'shepherd' },
    { ko: '세상', syl: ['se', 'sang'], rom: 'sesang', en: 'the world' },
    { ko: '친절', syl: ['chin', 'jeol'], rom: 'chinjeol', en: 'kindness' }
  ];

  const blocks = (w) => Array.from(w.ko);

  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  const MIN_CARDS = 34, MAX_CARDS = 40;

  /* Picks words whose syllable blocks don't repeat within the deal, so every block has
     exactly one home. Returns { words: [index into WORDS], stock, tableau } where each
     card is { id, w (position in words), i (syllable index), up }. Stock draws from its end. */
  function dealFromSeed(seed) {
    const rand = rng(seed);
    const order = shuffle(WORDS.map((_, k) => k), rand);
    const used = new Set();
    const words = [];
    let total = 0;
    for (const k of order) {
      const b = blocks(WORDS[k]);
      if (b.some((s) => used.has(s)) || total + b.length > MAX_CARDS) continue;
      b.forEach((s) => used.add(s));
      words.push(k);
      total += b.length;
      if (total >= MIN_CARDS) break;
    }
    const cards = [];
    let id = 1;
    words.forEach((k, w) => blocks(WORDS[k]).forEach((_, i) => cards.push({ id: id++, w, i, up: false })));
    shuffle(cards, rand);
    const tableau = [];
    for (let c = 0; c < 7; c++) {
      const col = cards.splice(0, c + 1);
      col[col.length - 1].up = true;
      tableau.push(col);
    }
    return { words, stock: cards, tableau };
  }

  const api = { WORDS, blocks, dealFromSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TNC_HANGEUL = api;
})(this);
