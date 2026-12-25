/* Hangeul Solitaire: the word list and deterministic deals.
   Used by the site (window.TNC_HANGEUL) and by tools/find-hangeul-deals.js (Node).

   Each word lists its syllable blocks, the romanization of each block as it is
   pronounced in the word (Revised Romanization), the whole-word romanization,
   an English meaning, an emoji and a mnemonic (tip) shown when the word is clicked. */
(function (root) {
  'use strict';

  const WORDS = [
    { ko: '하나님', syl: ['ha', 'na', 'nim'], rom: 'hananim', en: 'God', emoji: '☝️', tip: '하나 means “one”, so 하나님 is the One God! (님 adds respect.)' },
    { ko: '예수님', syl: ['ye', 'su', 'nim'], rom: 'yesunim', en: 'Jesus', emoji: '👑', tip: 'Sounds like “Yesu” for Jesus, and 님 is a respectful ending, like saying “Lord.”' },
    { ko: '사랑', syl: ['sa', 'rang'], rom: 'sarang', en: 'love', emoji: '❤️', tip: 'SA-RANG sounds like “Sir, a ring!”: you give a ring to someone you love.' },
    { ko: '기도', syl: ['gi', 'do'], rom: 'gido', en: 'prayer', emoji: '🙏', tip: 'GI-DO: “Gee, do talk to God!” Prayer is just talking with Him.' },
    { ko: '교회', syl: ['gyo', 'hoe'], rom: 'gyohoe', en: 'church', emoji: '⛪', tip: 'GYO-HOE sounds like “Go, hey!”: Sunday morning, off to church!' },
    { ko: '성경', syl: ['seong', 'gyeong'], rom: 'seonggyeong', en: 'the Bible', emoji: '📖', tip: '성 means “holy” and 경 means “scripture”: the Holy Scripture! (Look for 성 in 성령 and 성탄절 too.)' },
    { ko: '은혜', syl: ['eun', 'hye'], rom: 'eunhye', en: 'grace', emoji: '💝', tip: 'EUN-HYE: “Oh, hey!”, the happy surprise of kindness you didn’t earn. That’s grace.' },
    { ko: '평화', syl: ['pyeong', 'hwa'], rom: 'pyeonghwa', en: 'peace', emoji: '☮️', tip: 'PYEONG-HWA: a noisy ping-pong game ends with a calm “whaa…” Peace at last.' },
    { ko: '축복', syl: ['chuk', 'bok'], rom: 'chukbok', en: 'blessing', emoji: '🙌', tip: 'CHUK-BOK sounds like “chuck a box”: God chucks a box of blessings your way!' },
    { ko: '믿음', syl: ['mi', 'deum'], rom: 'mideum', en: 'faith', emoji: '⛰️', tip: 'MI-DEUM sounds like “meet ’em”: faith trusts God before we meet Him face to face.' },
    { ko: '소망', syl: ['so', 'mang'], rom: 'somang', en: 'hope', emoji: '🌅', tip: 'SO-MANG: “So, man… tomorrow’s a new day!” That’s hope.' },
    { ko: '감사', syl: ['gam', 'sa'], rom: 'gamsa', en: 'thanks', emoji: '💐', tip: 'GAM-SA: “Gum, sir?” Someone offers you gum, so you say thanks!' },
    { ko: '친구', syl: ['chin', 'gu'], rom: 'chingu', en: 'friend', emoji: '🤝', tip: 'CHIN-GU: chin to chin, giggling with your friend.' },
    { ko: '가족', syl: ['ga', 'jok'], rom: 'gajok', en: 'family', emoji: '👨‍👩‍👧', tip: 'GA-JOK sounds like “ga-JOKE”: family laughs at your jokes, even the bad ones.' },
    { ko: '빙수', syl: ['bing', 'su'], rom: 'bingsu', en: 'bingsoo (shaved ice)', emoji: '🍧', tip: 'BING-SU: “Bing! Sue!” Sue rings the bell because the shaved ice is ready.' },
    { ko: '딸기', syl: ['ttal', 'gi'], rom: 'ttalgi', en: 'strawberry', emoji: '🍓', tip: 'TTAL-GI sounds like “tall ghee”: picture a tall giraffe stretching for a strawberry.' },
    { ko: '망고', syl: ['mang', 'go'], rom: 'manggo', en: 'mango', emoji: '🥭', tip: 'MANG-GO is just “mango.” An easy one!' },
    { ko: '고양이', syl: ['go', 'yang', 'i'], rom: 'goyangi', en: 'cat', emoji: '🐱', tip: 'GO-YANG-I: “Go, yang, eee!”, the sound of a cat running off with your bingsoo.' },
    { ko: '기쁨', syl: ['gi', 'ppeum'], rom: 'gippeum', en: 'joy', emoji: '😄', tip: 'GI-PPEUM: “Gee, boom!” Joy bursts out like fireworks.' },
    { ko: '천국', syl: ['cheon', 'guk'], rom: 'cheonguk', en: 'heaven', emoji: '☁️', tip: '천 means “heaven” (also in 천사, angel) and 국 means “country”: the heavenly country!' },
    { ko: '십자가', syl: ['sip', 'ja', 'ga'], rom: 'sipjaga', en: 'the cross', emoji: '✝️', tip: '십 means “ten”: a cross looks just like the character for ten, 十!' },
    { ko: '안녕하세요', syl: ['an', 'nyeong', 'ha', 'se', 'yo'], rom: 'annyeonghaseyo', en: 'hello', emoji: '👋', tip: 'AN-NYEONG-HA-SE-YO: “On yawn, ha! Say yo!”, a sleepy hello that wakes up halfway.' },
    { ko: '감사합니다', syl: ['gam', 'sa', 'ham', 'ni', 'da'], rom: 'gamsahamnida', en: 'thank you', emoji: '🙇', tip: 'Starts with 감사 (thanks), then the polite ending 합니다: a big, polite thank you!' },
    { ko: '아멘', syl: ['a', 'men'], rom: 'amen', en: 'amen', emoji: '✅', tip: 'Same as in English! It means “so be it.”' },
    { ko: '할렐루야', syl: ['hal', 'lel', 'lu', 'ya'], rom: 'hallelluya', en: 'hallelujah', emoji: '🎉', tip: 'Same as in English! It’s Hebrew for “Praise the LORD!”' },
    { ko: '성령', syl: ['seong', 'nyeong'], rom: 'seongnyeong', en: 'the Holy Spirit', emoji: '🕊️', tip: '성 means “holy” (like in 성경) and 령 means “spirit”: the Holy Spirit.' },
    { ko: '준호', syl: ['jun', 'ho'], rom: 'junho', en: 'Junho', emoji: '💙', tip: 'Our Junho! Picture his blue headband and his topknot.' },
    { ko: '마음', syl: ['ma', 'eum'], rom: 'maeum', en: 'heart', emoji: '💗', tip: 'MA-EUM sounds like “Mom-um”: Mom has the biggest heart.' },
    { ko: '행복', syl: ['haeng', 'bok'], rom: 'haengbok', en: 'happiness', emoji: '😊', tip: 'HAENG-BOK: “hang, Bok!” Hang out with friends and feel happy.' },
    { ko: '선물', syl: ['seon', 'mul'], rom: 'seonmul', en: 'gift', emoji: '🎁', tip: 'SEON-MUL sounds like “sun mool”: the sunrise is God’s gift every morning.' },
    { ko: '용서', syl: ['yong', 'seo'], rom: 'yongseo', en: 'forgiveness', emoji: '🤗', tip: 'YONG-SEO sounds like “young, so…”: forgive like a little kid, quickly and completely.' },
    { ko: '노래', syl: ['no', 'rae'], rom: 'norae', en: 'song', emoji: '🎵', tip: 'NO-RAE: “No ray?” Even without sunshine, you can still sing a song.' },
    { ko: '찬양', syl: ['cha', 'nyang'], rom: 'chanyang', en: 'praise', emoji: '🎶', tip: 'CHAN-YANG sounds like “chant, young!”: praise God in song, young and old.' },
    { ko: '성탄절', syl: ['seong', 'tan', 'jeol'], rom: 'seongtanjeol', en: 'Christmas', emoji: '🎄', tip: '성 “holy” + 탄 “birth” + 절 “holiday”: the holy-birth holiday, Christmas!' },
    { ko: '부활절', syl: ['bu', 'hwal', 'jeol'], rom: 'buhwaljeol', en: 'Easter', emoji: '🐣', tip: '부활 means “resurrection” and 절 means “holiday”: the Resurrection holiday, Easter!' },
    { ko: '천사', syl: ['cheon', 'sa'], rom: 'cheonsa', en: 'angel', emoji: '👼', tip: '천 means “heaven” (like in 천국) and 사 means “messenger”: a messenger from heaven!' },
    { ko: '목자', syl: ['mok', 'ja'], rom: 'mokja', en: 'shepherd', emoji: '🐑', tip: '목 means “to tend a flock” and 자 means “person”: the person who tends the sheep.' },
    { ko: '세상', syl: ['se', 'sang'], rom: 'sesang', en: 'the world', emoji: '🌍', tip: 'SE-SANG: “Say, sang!” The whole world sang when Jesus was born.' },
    { ko: '친절', syl: ['chin', 'jeol'], rom: 'chinjeol', en: 'kindness', emoji: '💛', tip: '친 is the same as in 친구 (friend): being kind means acting like a friend!' }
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

  /* How many words can be open at once. After lowering this, rebuild the deals with
     tools/find-hangeul-deals.js so that every deal can still be won. */
  const AREAS = 5;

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

  const api = { WORDS, AREAS, blocks, dealFromSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TNC_HANGEUL = api;
})(this);
