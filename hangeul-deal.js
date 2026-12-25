/* Hangeul Solitaire: the word list and deterministic deals.
   Used by the site (window.TNC_HANGEUL) and by tools/find-hangeul-deals.js (Node).

   Each word lists its syllable blocks, the romanization of each block as it is
   pronounced in the word (Revised Romanization), the whole-word romanization,
   an English meaning, an emoji and a mnemonic (tip) shown when the word is clicked. */
(function (root) {
  'use strict';

  const WORDS = [
    // 하
    { ko: '하나님', syl: ['ha', 'na', 'nim'], rom: 'hananim', en: 'God', emoji: '☝️', tip: '하나 means “one”, so 하나님 is the One God! (님 adds respect.)' },
    { ko: '하늘', syl: ['ha', 'neul'], rom: 'haneul', en: 'sky', emoji: '🌌', tip: 'HA-NEUL: “Ha, null!” Not one cloud: zero, null. Just blue sky.' },
    { ko: '하루', syl: ['ha', 'ru'], rom: 'haru', en: 'one day', emoji: '📆', tip: 'HA-RU: “Ha! Roo!” A kangaroo hops through your whole day.' },
    { ko: '하마', syl: ['ha', 'ma'], rom: 'hama', en: 'hippo', emoji: '🦛', tip: 'HA-MA: “Ha, Mama!” A baby hippo laughing with its mama.' },
    { ko: '하트', syl: ['ha', 'teu'], rom: 'hateu', en: 'heart shape', emoji: '💟', tip: 'Just “heart” in a Korean accent: HA-TEU.' },
    { ko: '하품', syl: ['ha', 'pum'], rom: 'hapum', en: 'yawn', emoji: '🥱', tip: 'HA-PUM: open wide, “haaa,” then “pum,” your mouth shuts.' },
    // 예
    { ko: '예수님', syl: ['ye', 'su', 'nim'], rom: 'yesunim', en: 'Jesus', emoji: '👑', tip: 'Sounds like “Yesu” for Jesus, and 님 is a respectful ending, like saying “Lord.”' },
    { ko: '예배', syl: ['ye', 'bae'], rom: 'yebae', en: 'worship service', emoji: '🛐', tip: 'YE-BAE: what we gather for on Sunday at 교회 (church).' },
    { ko: '예술', syl: ['ye', 'sul'], rom: 'yesul', en: 'art', emoji: '🎨', tip: 'YE-SUL: “Yes, all” of it belongs in the art museum.' },
    { ko: '예약', syl: ['ye', 'yak'], rom: 'yeyak', en: 'reservation', emoji: '📝', tip: '예 means “beforehand” and 약 means “promise.”' },
    { ko: '예언', syl: ['ye', 'eon'], rom: 'yeeon', en: 'prophecy', emoji: '📜', tip: '예 means “beforehand” and 언 means “words.”' },
    // 사
    { ko: '사랑', syl: ['sa', 'rang'], rom: 'sarang', en: 'love', emoji: '❤️', tip: 'SA-RANG sounds like “Sir, a ring!”: you give a ring to someone you love.' },
    { ko: '사람', syl: ['sa', 'ram'], rom: 'saram', en: 'person', emoji: '🧍', tip: 'One letter away from 사랑 (love). People are for loving!' },
    { ko: '사과', syl: ['sa', 'gwa'], rom: 'sagwa', en: 'apple', emoji: '🍎', tip: 'SA-GWA also means “apology.” Say sorry with an apple!' },
    { ko: '사자', syl: ['sa', 'ja'], rom: 'saja', en: 'lion', emoji: '🦁', tip: 'SA-JA: like Daniel, stay calm when you meet a 사자.' },
    { ko: '사탕', syl: ['sa', 'tang'], rom: 'satang', en: 'candy', emoji: '🍬', tip: 'SA-TANG: sweet and tangy. Candy!' },
    { ko: '사슴', syl: ['sa', 'seum'], rom: 'saseum', en: 'deer', emoji: '🦌', tip: 'SA-SEUM: “Saw some!” Saw some deer in the woods.' },
    // 기
    { ko: '기도', syl: ['gi', 'do'], rom: 'gido', en: 'prayer', emoji: '🙏', tip: 'GI-DO: “Gee, do talk to God!” Prayer is just talking with Him.' },
    { ko: '기쁨', syl: ['gi', 'ppeum'], rom: 'gippeum', en: 'joy', emoji: '😄', tip: 'GI-PPEUM: “Gee, boom!” Joy bursts out like fireworks.' },
    { ko: '기차', syl: ['gi', 'cha'], rom: 'gicha', en: 'train', emoji: '🚂', tip: '차 means “vehicle.” 기 is “steam”: a steam vehicle, the train.' },
    { ko: '기린', syl: ['gi', 'rin'], rom: 'girin', en: 'giraffe', emoji: '🦒', tip: 'GI-RIN: both giraffe and 기린 start with a “gi.”' },
    { ko: '기분', syl: ['gi', 'bun'], rom: 'gibun', en: 'mood, feeling', emoji: '🎭', tip: 'GI-BUN: “Give a bun” to someone and their mood goes up.' },
    { ko: '기억', syl: ['gi', 'eok'], rom: 'gieok', en: 'memory', emoji: '🧠', tip: '기억 sounds like 기역, the name of the letter ㄱ. Remember your first letter!' },
    // 교
    { ko: '교회', syl: ['gyo', 'hoe'], rom: 'gyohoe', en: 'church', emoji: '⛪', tip: 'GYO-HOE sounds like “Go, hey!”: Sunday morning, off to church!' },
    { ko: '교실', syl: ['gyo', 'sil'], rom: 'gyosil', en: 'classroom', emoji: '🏫', tip: '교 means “teach” and 실 means “room.”' },
    { ko: '교사', syl: ['gyo', 'sa'], rom: 'gyosa', en: 'schoolteacher', emoji: '👩‍🏫', tip: '교 means “teach.” It is the job; you call your teacher 선생님.' },
    { ko: '교복', syl: ['gyo', 'bok'], rom: 'gyobok', en: 'school uniform', emoji: '👔', tip: '교 means “school” and 복 means “clothes.”' },
    { ko: '교통', syl: ['gyo', 'tong'], rom: 'gyotong', en: 'traffic', emoji: '🚦', tip: 'GYO-TONG: “Go, Tong!” The light is green.' },
    // 성
    { ko: '성경', syl: ['seong', 'gyeong'], rom: 'seonggyeong', en: 'the Bible', emoji: '📖', tip: '성 means “holy” and 경 means “scripture”: the Holy Scripture! (Look for 성 in 성령 and 성탄절 too.)' },
    { ko: '성령', syl: ['seong', 'nyeong'], rom: 'seongnyeong', en: 'the Holy Spirit', emoji: '🕊️', tip: '성 means “holy” (like in 성경) and 령 means “spirit”: the Holy Spirit.' },
    { ko: '성탄절', syl: ['seong', 'tan', 'jeol'], rom: 'seongtanjeol', en: 'Christmas', emoji: '🎄', tip: '성 “holy” + 탄 “birth” + 절 “holiday”: the holy-birth holiday, Christmas!' },
    { ko: '성공', syl: ['seong', 'gong'], rom: 'seonggong', en: 'success', emoji: '🏆', tip: 'SEONG-GONG: bang the gong, you did it!' },
    { ko: '성격', syl: ['seong', 'gyeok'], rom: 'seonggyeok', en: 'personality', emoji: '🧩', tip: 'This 성 means “nature”: the nature you were born with.' },
    { ko: '성인', syl: ['seong', 'in'], rom: 'seongin', en: 'adult', emoji: '🧑', tip: '인 means “person”: a grown-up person.' },
    // 은
    { ko: '은혜', syl: ['eun', 'hye'], rom: 'eunhye', en: 'grace', emoji: '💝', tip: 'EUN-HYE: “Oh, hey!”, the happy surprise of kindness you didn’t earn. That’s grace.' },
    { ko: '은행', syl: ['eun', 'haeng'], rom: 'eunhaeng', en: 'bank', emoji: '🏦', tip: '은 means “silver”: a place for silver.' },
    { ko: '은하수', syl: ['eun', 'ha', 'su'], rom: 'eunhasu', en: 'the Milky Way', emoji: '✨', tip: '은 is “silver,” 하 is “river,” 수 is “water”: the silver river.' },
    { ko: '은색', syl: ['eun', 'saek'], rom: 'eunsaek', en: 'silver (color)', emoji: '🥈', tip: '은 means “silver” and 색 means “color.”' },
    // 평
    { ko: '평화', syl: ['pyeong', 'hwa'], rom: 'pyeonghwa', en: 'peace', emoji: '☮️', tip: 'PYEONG-HWA: a noisy ping-pong game ends with a calm “whaa…” Peace at last.' },
    { ko: '평일', syl: ['pyeong', 'il'], rom: 'pyeongil', en: 'weekday', emoji: '💼', tip: '평 means “ordinary” here and 일 means “day.”' },
    { ko: '평생', syl: ['pyeong', 'saeng'], rom: 'pyeongsaeng', en: 'a whole lifetime', emoji: '♾️', tip: '생 means “life”: all your life.' },
    { ko: '평균', syl: ['pyeong', 'gyun'], rom: 'pyeonggyun', en: 'average', emoji: '📊', tip: '평 means “level”: make everything even.' },
    // 축
    { ko: '축복', syl: ['chuk', 'bok'], rom: 'chukbok', en: 'blessing', emoji: '🙌', tip: 'CHUK-BOK sounds like “chuck a box”: God chucks a box of blessings your way!' },
    { ko: '축구', syl: ['chuk', 'gu'], rom: 'chukgu', en: 'soccer', emoji: '⚽', tip: '축 means “kick” here and 구 means “ball.”' },
    { ko: '축하', syl: ['chuk', 'ha'], rom: 'chukha', en: 'congratulations', emoji: '🎊', tip: '축 means “to wish well,” the same as in 축복 (blessing).' },
    { ko: '축제', syl: ['chuk', 'je'], rom: 'chukje', en: 'festival', emoji: '🎪', tip: '축 is the same as in 축하 (congratulations): time to celebrate.' },
    // 소
    { ko: '소망', syl: ['so', 'mang'], rom: 'somang', en: 'hope', emoji: '🌅', tip: 'SO-MANG: “So, man… tomorrow’s a new day!” That’s hope.' },
    { ko: '소금', syl: ['so', 'geum'], rom: 'sogeum', en: 'salt', emoji: '🧂', tip: 'SO-GEUM: “You are the 소금 of the earth” (Matthew 5:13).' },
    { ko: '소리', syl: ['so', 'ri'], rom: 'sori', en: 'sound', emoji: '🔊', tip: 'SO-RI: “Sorry, what was that sound?”' },
    { ko: '소풍', syl: ['so', 'pung'], rom: 'sopung', en: 'picnic', emoji: '🧺', tip: '풍 means “wind”: a little stroll in the breeze.' },
    { ko: '소나무', syl: ['so', 'na', 'mu'], rom: 'sonamu', en: 'pine tree', emoji: '🌲', tip: '나무 means “tree,” so the 솔 (pine) tree is 소나무.' },
    // 감
    { ko: '감사', syl: ['gam', 'sa'], rom: 'gamsa', en: 'thanks', emoji: '💐', tip: 'GAM-SA: “Gum, sir?” Someone offers you gum, so you say thanks!' },
    { ko: '감사합니다', syl: ['gam', 'sa', 'ham', 'ni', 'da'], rom: 'gamsahamnida', en: 'thank you', emoji: '🙇', tip: 'Starts with 감사 (thanks), then the polite ending 합니다: a big, polite thank you!' },
    { ko: '감자', syl: ['gam', 'ja'], rom: 'gamja', en: 'potato', emoji: '🥔', tip: 'You may know it from 감자탕 (gamjatang), a spicy stew.' },
    { ko: '감기', syl: ['gam', 'gi'], rom: 'gamgi', en: 'a cold', emoji: '🤧', tip: 'GAM-GI: your nose feels all “gummy.” You have a cold.' },
    { ko: '감독', syl: ['gam', 'dok'], rom: 'gamdok', en: 'director, coach', emoji: '🎬', tip: 'GAM-DOK: the “game doc” who tells the team what to do.' },
    { ko: '감동', syl: ['gam', 'dong'], rom: 'gamdong', en: 'being deeply moved', emoji: '🥹', tip: '동 means “move”: your heart is moved.' },
    // 친
    { ko: '친구', syl: ['chin', 'gu'], rom: 'chingu', en: 'friend', emoji: '🤝', tip: 'CHIN-GU: chin to chin, giggling with your friend.' },
    { ko: '친절', syl: ['chin', 'jeol'], rom: 'chinjeol', en: 'kindness', emoji: '💛', tip: '친 is the same as in 친구 (friend): being kind means acting like a friend!' },
    { ko: '친척', syl: ['chin', 'cheok'], rom: 'chincheok', en: 'relative', emoji: '👥', tip: '친 means “close,” the same as in 친구 (friend).' },
    { ko: '친동생', syl: ['chin', 'dong', 'saeng'], rom: 'chindongsaeng', en: 'younger brother or sister', emoji: '🧑‍🤝‍🧑', tip: '동생 is a younger sibling, and 친 means related by blood.' },
    // 가
    { ko: '가족', syl: ['ga', 'jok'], rom: 'gajok', en: 'family', emoji: '👨‍👩‍👧', tip: 'GA-JOK sounds like “ga-JOKE”: family laughs at your jokes, even the bad ones.' },
    { ko: '가방', syl: ['ga', 'bang'], rom: 'gabang', en: 'bag', emoji: '🎒', tip: 'GA-BANG: drop your heavy bag on the floor. Bang!' },
    { ko: '가수', syl: ['ga', 'su'], rom: 'gasu', en: 'singer', emoji: '🎤', tip: '가 means “song” (as in 찬송가, hymn): a song person.' },
    { ko: '가을', syl: ['ga', 'eul'], rom: 'gaeul', en: 'autumn', emoji: '🍂', tip: 'GA-EUL: “Gah, all” the leaves are falling!' },
    { ko: '가위', syl: ['ga', 'wi'], rom: 'gawi', en: 'scissors', emoji: '✂️', tip: 'The Korean rock-paper-scissors chant starts with it: 가위바위보!' },
    { ko: '가지', syl: ['ga', 'ji'], rom: 'gaji', en: 'eggplant', emoji: '🍆', tip: 'GA-JI: “Gah, gee!” That is one purple vegetable.' },
    // 빙
    { ko: '빙수', syl: ['bing', 'su'], rom: 'bingsu', en: 'bingsoo (shaved ice)', emoji: '🍧', tip: 'BING-SU: “Bing! Sue!” Sue rings the bell because the shaved ice is ready.' },
    { ko: '빙하', syl: ['bing', 'ha'], rom: 'bingha', en: 'glacier', emoji: '🧊', tip: '빙 means “ice,” the same as in 빙수 (bingsoo)!' },
    { ko: '빙산', syl: ['bing', 'san'], rom: 'bingsan', en: 'iceberg', emoji: '🚢', tip: '빙 means “ice” and 산 means “mountain”: an ice mountain.' },
    { ko: '빙판', syl: ['bing', 'pan'], rom: 'bingpan', en: 'icy ground', emoji: '⛸️', tip: '빙 means “ice” and 판 means “board”: slippery!' },
    { ko: '빙고', syl: ['bing', 'go'], rom: 'binggo', en: 'bingo', emoji: '🎱', tip: 'The same as in English. Bingo!' },
    // 망
    { ko: '망고', syl: ['mang', 'go'], rom: 'manggo', en: 'mango', emoji: '🥭', tip: 'MANG-GO is just “mango.” An easy one!' },
    { ko: '망치', syl: ['mang', 'chi'], rom: 'mangchi', en: 'hammer', emoji: '🔨', tip: 'MANG-CHI: “Munchy” hammer takes a bite out of the wall.' },
    { ko: '망원경', syl: ['mang', 'won', 'gyeong'], rom: 'mangwongyeong', en: 'telescope', emoji: '🔭', tip: '원 means “far” and 경 means “lens”: a lens for seeing far.' },
    { ko: '망토', syl: ['mang', 'to'], rom: 'mangto', en: 'cape', emoji: '🧛', tip: 'From the French word “manteau,” a cloak.' },
    // 고
    { ko: '고양이', syl: ['go', 'yang', 'i'], rom: 'goyangi', en: 'cat', emoji: '🐱', tip: 'GO-YANG-I: “Go, yang, eee!”, the sound of a cat running off with your bingsoo.' },
    { ko: '고기', syl: ['go', 'gi'], rom: 'gogi', en: 'meat', emoji: '🥩', tip: 'You may know it from 불고기 (bulgogi), “fire meat.”' },
    { ko: '고래', syl: ['go', 'rae'], rom: 'gorae', en: 'whale', emoji: '🐋', tip: 'GO-RAE: “Go, ray!” The whale races a stingray.' },
    { ko: '고추', syl: ['go', 'chu'], rom: 'gochu', en: 'chili pepper', emoji: '🌶️', tip: 'You may know it from 고추장 (gochujang), chili paste.' },
    { ko: '고구마', syl: ['go', 'gu', 'ma'], rom: 'goguma', en: 'sweet potato', emoji: '🍠', tip: 'GO-GU-MA: “Go, go, Ma!” Mom runs to get hot sweet potatoes.' },
    { ko: '고향', syl: ['go', 'hyang'], rom: 'gohyang', en: 'hometown', emoji: '🏡', tip: 'GO-HYANG: the place you “go” back to.' },
    // 천
    { ko: '천국', syl: ['cheon', 'guk'], rom: 'cheonguk', en: 'heaven', emoji: '☁️', tip: '천 means “heaven” (also in 천사, angel) and 국 means “country”: the heavenly country!' },
    { ko: '천사', syl: ['cheon', 'sa'], rom: 'cheonsa', en: 'angel', emoji: '👼', tip: '천 means “heaven” (like in 천국) and 사 means “messenger”: a messenger from heaven!' },
    { ko: '천둥', syl: ['cheon', 'dung'], rom: 'cheondung', en: 'thunder', emoji: '⛈️', tip: 'CHEON-DUNG: say it low and loud. It rumbles!' },
    { ko: '천재', syl: ['cheon', 'jae'], rom: 'cheonjae', en: 'genius', emoji: '💡', tip: '천 means “heaven” and 재 means “talent”: heaven-given talent.' },
    { ko: '천천히', syl: ['cheon', 'cheon', 'hi'], rom: 'cheoncheonhi', en: 'slowly', emoji: '🐢', tip: 'CHEON-CHEON-HI: two of the same block, so take it slowly.' },
    // 십
    { ko: '십자가', syl: ['sip', 'ja', 'ga'], rom: 'sipjaga', en: 'the cross', emoji: '✝️', tip: '십 means “ten”: a cross looks just like the character for ten, 十!' },
    { ko: '십이월', syl: ['si', 'bi', 'wol'], rom: 'sibiwol', en: 'December', emoji: '🗓️', tip: '십 is ten, 이 is two, 월 is month: month twelve.' },
    { ko: '십일조', syl: ['si', 'bil', 'jo'], rom: 'sibiljo', en: 'tithe', emoji: '🪙', tip: '십 is ten and 일 is one: one part out of ten.' },
    { ko: '십대', syl: ['sip', 'dae'], rom: 'sipdae', en: 'teens', emoji: '🧑‍🎤', tip: '십 means “ten”: the ages that start with ten.' },
    // 안
    { ko: '안녕하세요', syl: ['an', 'nyeong', 'ha', 'se', 'yo'], rom: 'annyeonghaseyo', en: 'hello', emoji: '👋', tip: 'AN-NYEONG-HA-SE-YO: “On yawn, ha! Say yo!”, a sleepy hello that wakes up halfway.' },
    { ko: '안경', syl: ['an', 'gyeong'], rom: 'angyeong', en: 'glasses', emoji: '👓', tip: '안 means “eye” and 경 means “lens”: eye lenses.' },
    { ko: '안개', syl: ['an', 'gae'], rom: 'angae', en: 'fog', emoji: '🌫️', tip: 'AN-GAE: “Uncanny” how you can’t see a thing in the fog.' },
    { ko: '안전', syl: ['an', 'jeon'], rom: 'anjeon', en: 'safety', emoji: '🦺', tip: '안 means “peaceful,” the same as in 안녕 (hello).' },
    { ko: '안내', syl: ['an', 'nae'], rom: 'annae', en: 'guidance', emoji: 'ℹ️', tip: 'You will see 안내 on the information desk at a Korean airport.' },
    // 아
    { ko: '아멘', syl: ['a', 'men'], rom: 'amen', en: 'amen', emoji: '✅', tip: 'Same as in English! It means “so be it.”' },
    { ko: '아빠', syl: ['a', 'ppa'], rom: 'appa', en: 'dad', emoji: '👨', tip: 'A-PPA sounds like “Papa.” In the Bible, Abba is a word for father too!' },
    { ko: '아기', syl: ['a', 'gi'], rom: 'agi', en: 'baby', emoji: '👶', tip: 'A-GI: “Aww, gee!” what everyone says to a baby.' },
    { ko: '아침', syl: ['a', 'chim'], rom: 'achim', en: 'morning', emoji: '🌄', tip: 'It means both “morning” and “breakfast.”' },
    { ko: '아들', syl: ['a', 'deul'], rom: 'adeul', en: 'son', emoji: '👦', tip: 'A-DEUL: “A doll!” Grandma says of her favorite boy.' },
    { ko: '아이', syl: ['a', 'i'], rom: 'ai', en: 'child', emoji: '🧒', tip: 'A-I: “Ah, ee!” the sounds of a playground.' },
    // 할
    { ko: '할렐루야', syl: ['hal', 'lel', 'lu', 'ya'], rom: 'hallelluya', en: 'hallelujah', emoji: '🎉', tip: 'Same as in English! It’s Hebrew for “Praise the LORD!”' },
    { ko: '할머니', syl: ['hal', 'meo', 'ni'], rom: 'halmeoni', en: 'grandmother', emoji: '👵', tip: '어머니 is “mother,” so 할머니 is the grand one.' },
    { ko: '할아버지', syl: ['ha', 'ra', 'beo', 'ji'], rom: 'harabeoji', en: 'grandfather', emoji: '👴', tip: '아버지 is “father,” so 할아버지 is the grand one.' },
    { ko: '할인', syl: ['ha', 'rin'], rom: 'harin', en: 'discount', emoji: '🏷️', tip: 'Look for 할인 on signs in Korean shops: it’s a sale!' },
    // 마
    { ko: '마음', syl: ['ma', 'eum'], rom: 'maeum', en: 'heart', emoji: '💗', tip: 'MA-EUM sounds like “Mom-um”: Mom has the biggest heart.' },
    { ko: '마늘', syl: ['ma', 'neul'], rom: 'maneul', en: 'garlic', emoji: '🧄', tip: 'MA-NEUL: “Manual” labor: peeling all that garlic by hand.' },
    { ko: '마을', syl: ['ma', 'eul'], rom: 'maeul', en: 'village', emoji: '🏘️', tip: 'One letter away from 마음 (heart). A village has a big heart.' },
    { ko: '마당', syl: ['ma', 'dang'], rom: 'madang', en: 'yard', emoji: '🪴', tip: 'MA-DANG: “Ma, dang!” What a nice yard.' },
    { ko: '마차', syl: ['ma', 'cha'], rom: 'macha', en: 'horse carriage', emoji: '🐎', tip: '마 means “horse” and 차 means “vehicle.”' },
    // 행
    { ko: '행복', syl: ['haeng', 'bok'], rom: 'haengbok', en: 'happiness', emoji: '😊', tip: 'HAENG-BOK: “hang, Bok!” Hang out with friends and feel happy.' },
    { ko: '행운', syl: ['haeng', 'un'], rom: 'haengun', en: 'good luck', emoji: '🍀', tip: '행 means “fortunate,” the same as in 행복 (happiness).' },
    { ko: '행동', syl: ['haeng', 'dong'], rom: 'haengdong', en: 'action', emoji: '🏃', tip: '동 means “move,” the same as in 감동 (being moved).' },
    { ko: '행성', syl: ['haeng', 'seong'], rom: 'haengseong', en: 'planet', emoji: '🪐', tip: '성 means “star” here: a star that travels.' },
    // 선
    { ko: '선물', syl: ['seon', 'mul'], rom: 'seonmul', en: 'gift', emoji: '🎁', tip: 'SEON-MUL sounds like “sun mool”: the sunrise is God’s gift every morning.' },
    { ko: '선생님', syl: ['seon', 'saeng', 'nim'], rom: 'seonsaengnim', en: 'teacher', emoji: '🧑‍🏫', tip: '님 adds respect, just like in 하나님 and 예수님.' },
    { ko: '선풍기', syl: ['seon', 'pung', 'gi'], rom: 'seonpunggi', en: 'electric fan', emoji: '🌀', tip: '풍 means “wind” and 기 means “machine”: a wind machine.' },
    { ko: '선교사', syl: ['seon', 'gyo', 'sa'], rom: 'seongyosa', en: 'missionary', emoji: '🌏', tip: 'Look for 교, “teach,” the same as in 교회 (church).' },
    { ko: '선인장', syl: ['seo', 'nin', 'jang'], rom: 'seoninjang', en: 'cactus', emoji: '🌵', tip: 'SEO-NIN-JANG: “So neat, Jang!” Jang shows off a prickly cactus.' },
    // 용
    { ko: '용서', syl: ['yong', 'seo'], rom: 'yongseo', en: 'forgiveness', emoji: '🤗', tip: 'YONG-SEO sounds like “young, so…”: forgive like a little kid, quickly and completely.' },
    { ko: '용기', syl: ['yong', 'gi'], rom: 'yonggi', en: 'courage', emoji: '🦸', tip: 'YONG-GI: a “young guy” like David facing Goliath with courage.' },
    { ko: '용돈', syl: ['yong', 'don'], rom: 'yongdon', en: 'allowance', emoji: '💵', tip: '돈 means “money”: money for you to use.' },
    { ko: '용암', syl: ['yong', 'am'], rom: 'yongam', en: 'lava', emoji: '🌋', tip: '용 means “melt” and 암 means “rock”: melted rock.' },
    // 노
    { ko: '노래', syl: ['no', 'rae'], rom: 'norae', en: 'song', emoji: '🎵', tip: 'NO-RAE: “No ray?” Even without sunshine, you can still sing a song.' },
    { ko: '노트', syl: ['no', 'teu'], rom: 'noteu', en: 'notebook', emoji: '📓', tip: 'NO-TEU: just “note” in a Korean accent.' },
    { ko: '노을', syl: ['no', 'eul'], rom: 'noeul', en: 'sunset glow', emoji: '🌇', tip: 'NO-EUL: “No, all” the light is leaving!' },
    { ko: '노인', syl: ['no', 'in'], rom: 'noin', en: 'elderly person', emoji: '🧓', tip: '인 means “person”: an older person.' },
    { ko: '노력', syl: ['no', 'ryeok'], rom: 'noryeok', en: 'effort', emoji: '💪', tip: '력 means “strength”: use your strength.' },
    // 찬
    { ko: '찬양', syl: ['cha', 'nyang'], rom: 'chanyang', en: 'praise', emoji: '🎶', tip: 'CHAN-YANG sounds like “chant, young!”: praise God in song, young and old.' },
    { ko: '찬송가', syl: ['chan', 'song', 'ga'], rom: 'chansongga', en: 'hymn', emoji: '🎼', tip: '찬 means “praise,” the same as in 찬양. 가 means “song.”' },
    { ko: '찬물', syl: ['chan', 'mul'], rom: 'chanmul', en: 'cold water', emoji: '🚰', tip: '물 means “water.” 찬 means “cold” here.' },
    { ko: '찬성', syl: ['chan', 'seong'], rom: 'chanseong', en: 'agreement', emoji: '👍', tip: 'CHAN-SEONG: raise your hand if you are for it!' },
    // 부
    { ko: '부활절', syl: ['bu', 'hwal', 'jeol'], rom: 'buhwaljeol', en: 'Easter', emoji: '🐣', tip: '부활 means “resurrection” and 절 means “holiday”: the Resurrection holiday, Easter!' },
    { ko: '부모님', syl: ['bu', 'mo', 'nim'], rom: 'bumonim', en: 'parents', emoji: '👪', tip: '부 means “father” and 모 means “mother,” plus the respectful 님.' },
    { ko: '부엌', syl: ['bu', 'eok'], rom: 'bueok', en: 'kitchen', emoji: '🍳', tip: 'BU-EOK: “Boo! Uck!” Someone burned dinner in the kitchen.' },
    { ko: '부자', syl: ['bu', 'ja'], rom: 'buja', en: 'rich person', emoji: '🤑', tip: '자 means “person,” the same as in 목자 (shepherd).' },
    { ko: '부채', syl: ['bu', 'chae'], rom: 'buchae', en: 'hand fan', emoji: '🪭', tip: 'BU-CHAE: “Boo, chase” the heat away with a fan.' },
    // 목
    { ko: '목자', syl: ['mok', 'ja'], rom: 'mokja', en: 'shepherd', emoji: '🐑', tip: '목 means “to tend a flock” and 자 means “person”: the person who tends the sheep.' },
    { ko: '목사님', syl: ['mok', 'sa', 'nim'], rom: 'moksanim', en: 'pastor', emoji: '🧑‍💼', tip: '목 means “to tend,” the same as in 목자. A pastor tends the flock.' },
    { ko: '목걸이', syl: ['mok', 'geo', 'ri'], rom: 'mokgeori', en: 'necklace', emoji: '📿', tip: '목 means “neck” here, and 걸이 is a thing you hang.' },
    { ko: '목소리', syl: ['mok', 'so', 'ri'], rom: 'moksori', en: 'voice', emoji: '🗣️', tip: '목 is “throat” and 소리 is “sound”: throat sound, your voice.' },
    { ko: '목요일', syl: ['mo', 'gyo', 'il'], rom: 'mogyoil', en: 'Thursday', emoji: '🌳', tip: '목 means “tree” here: Thursday is tree day.' },
    // 세
    { ko: '세상', syl: ['se', 'sang'], rom: 'sesang', en: 'the world', emoji: '🌍', tip: 'SE-SANG: “Say, sang!” The whole world sang when Jesus was born.' },
    { ko: '세례', syl: ['se', 'rye'], rom: 'serye', en: 'baptism', emoji: '💧', tip: '세 means “wash” here, the same as in 세수 (washing your face).' },
    { ko: '세수', syl: ['se', 'su'], rom: 'sesu', en: 'washing your face', emoji: '🧼', tip: '세 means “wash” and 수 means “hand.” Today it means washing your face.' },
    { ko: '세모', syl: ['se', 'mo'], rom: 'semo', en: 'triangle', emoji: '🔺', tip: '세 means “three” and 모 means “corner”: three corners!' },
    { ko: '세탁기', syl: ['se', 'tak', 'gi'], rom: 'setakgi', en: 'washing machine', emoji: '🫧', tip: '세탁 means “laundry” and 기 means “machine.”' },
    // 수
    { ko: '수박', syl: ['su', 'bak'], rom: 'subak', en: 'watermelon', emoji: '🍉', tip: 'SU-BAK: “Soup? Back!” Put the soup back, we want watermelon.' },
    { ko: '수건', syl: ['su', 'geon'], rom: 'sugeon', en: 'towel', emoji: '🧖', tip: '수 means “hand”: a cloth for your hands.' },
    { ko: '수영', syl: ['su', 'yeong'], rom: 'suyeong', en: 'swimming', emoji: '🏊', tip: '수 means “water” here. Swimming happens in water!' },
    { ko: '수요일', syl: ['su', 'yo', 'il'], rom: 'suyoil', en: 'Wednesday', emoji: '🐫', tip: 'Every weekday ends in 요일. 수 is “water,” so it is water day.' },
    { ko: '수달', syl: ['su', 'dal'], rom: 'sudal', en: 'otter', emoji: '🦦', tip: '수 means “water”: an otter lives in it.' }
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

  /* Each game drills a few starting blocks: FOCUS blocks, with up to PER_FOCUS words for each. */
  const FOCUS = 4, PER_FOCUS = 4;
  const byFirst = new Map();
  WORDS.forEach((w, k) => {
    const b = blocks(w)[0];
    if (!byFirst.has(b)) byFirst.set(b, []);
    byFirst.get(b).push(k);
  });

  // How a block sounds by itself (Revised Romanization). It can shift inside a word, so
  // each word keeps its own spelling in `syl`.
  const INITIAL = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
  const VOWEL = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
  const FINAL = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'k', 'm', 'l', 'l', 'l', 'p', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];
  function sound(block) {
    const n = block.charCodeAt(0) - 0xac00;
    return INITIAL[Math.floor(n / 588)] + VOWEL[Math.floor((n % 588) / 28)] + FINAL[n % 28];
  }

  /* Matching blocks are interchangeable, so an open area isn't tied to one word until its
     blocks can only be one. This checks that every open area can still become a different
     word from the ones left to spell, which also keeps blocks from ever being used up wrong. */
  function canFinish(areas, left) {
    const open = areas.filter(Boolean).sort((a, b) => b.length - a.length);
    const used = new Set();
    const assign = (k) => k === open.length || left.some((w) => {
      if (used.has(w) || !w.startsWith(open[k])) return false;
      used.add(w);
      if (assign(k + 1)) return true;
      used.delete(w);
      return false;
    });
    return assign(0);
  }

  /* areas: what each area spells so far ('' when empty). left: words still to spell. */
  function fits(block, areas, j, left) {
    return canFinish(areas.map((a, k) => (k === j ? a + block : a)), left);
  }

  /* Returns { focus: [starting blocks], words: [index into WORDS, grouped by focus block],
     stock, tableau } where each card is { id, s (its block), up }. Stock draws from its end. */
  function dealFromSeed(seed) {
    const rand = rng(seed);
    const focus = shuffle(Array.from(byFirst.keys()), rand).slice(0, FOCUS);
    const words = [];
    focus.forEach((b) => {
      const picked = [];
      shuffle(byFirst.get(b).slice(), rand).forEach((k) => {
        const ko = WORDS[k].ko;
        // Skip a word that starts another one (감사, 감사합니다): the area couldn't tell when to stop.
        const clash = picked.some((x) => WORDS[x].ko.startsWith(ko) || ko.startsWith(WORDS[x].ko));
        if (picked.length < PER_FOCUS && !clash) picked.push(k);
      });
      words.push(...picked);
    });
    const cards = [];
    words.forEach((k) => blocks(WORDS[k]).forEach((s) => cards.push({ s, up: false })));
    shuffle(cards, rand);
    cards.forEach((c, k) => { c.id = k + 1; });
    const tableau = [];
    for (let c = 0; c < 7; c++) {
      const col = cards.splice(0, c + 1);
      col[col.length - 1].up = true;
      tableau.push(col);
    }
    return { focus, words, stock: cards, tableau };
  }

  const api = { WORDS, AREAS, blocks, sound, fits, dealFromSeed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TNC_HANGEUL = api;
})(this);
