// The helpers and each other: what each one brings, what happens between them, and what it's like when somebody goes.

// Everybody has one gift and one struggle, and each gift is just what another one's struggle needs. Nobody is the strong
// one. A gift comes from who they are and what they've been through, never from their background or their job.
//   lifts: whose struggle this gift helps with
window.TOWN_GIFTS = {
  faith: { name: 'Faith', lifts: 'hope', about: 'Steady, and hard to shake.', struggle: 'Can grow hard, and quick to anger.', helps: 'steadies', needs: 'Love softens a hard day.' },
  hope: { name: 'Hope', lifts: 'love', about: 'Always sees what could be.', struggle: 'Gets afraid when plans shake.', helps: 'lifts up', needs: 'Faith steadies a frightened day.' },
  love: { name: 'Love', lifts: 'faith', about: 'Notices who’s been left out.', struggle: 'Wears out, and loses heart.', helps: 'softens', needs: 'Hope lifts a worn-out day.' }
};
window.TOWN_GIFT_OF = { dolsoe: 'love', boksun: 'love', mandeok: 'faith', suni: 'hope', chilbok: 'hope', okbun: 'faith', gapdol: 'hope', kkeutsun: 'love', samwol: 'faith' };

// Two scenes for every pair: one when they become friends, and one when they're like family. The lines take turns,
// starting with the first name in the key. An empty first line lets the other one start.
window.TOWN_PALS = {
  'dolsoe+boksun': [
    ['Did I wake you, dropping that crate? I saw you jump.', 'I always jump. You said sorry before it had even landed.', 'I’ll whistle when I’m carrying something. Then you’ll know it’s only me.', 'What will you whistle? ... Oh, I know that one. You hum it all day.'],
    ['', 'You came the long way home last night. Past the tavern, and then back, and then past it again.', 'You saw that? I was hoping nobody would.', 'I put the lantern in my window. I thought, if he can see one light, he’ll know which way is home.', 'I did see it. I walked at it the whole way. I didn’t know it was for me.']],
  'dolsoe+mandeok': [
    ['You’re up early, grandfather.', 'You’re up late. I can tell, those are yesterday’s eyes.', 'Couldn’t sleep. I didn’t drink, though.', 'Then sit down. It’s nearly tomorrow. We’ll wait for it together.'],
    ['How did you do it? Carry on, after your wife?', 'Badly. Then a bit less badly. I got up and swept.', 'That’s all? Sweeping?', 'It isn’t about the floor, lad. Here, take the other broom.']],
  'dolsoe+suni': [
    ['', 'Is it true you know every bend in the river? I crossed it eleven times, and I was looking at my feet.', 'Then you missed the best part! There’s a bend shaped like a duck.', 'A DUCK? You have to show me. No, draw it. No, both!'],
    ['I was thinking about not coming to supper. It’s been one of those days.', 'I’ve got one of those plans! We’re going to eat outside and count boats.', 'There aren’t any boats at night, Suni.', 'So we’ll win easily. Come on, bring your blanket.']],
  'dolsoe+chilbok': [
    ['You’ve slept under the stone bridge? The one with the drip?', 'The drip! It gets you right in the ear!', 'Left side’s dry.', 'NOW you tell me.'],
    ['', 'When my legs want to run, I think about your bridge. It isn’t such a good bridge, is it?', 'It’s an awful bridge. I miss it sometimes, though. Nobody was let down by me there.', 'I would’ve been. I’d have been stood on the dry side wondering where you’d got to.', '... Come on, let’s go and see what’s for supper.']],
  'dolsoe+okbun': [
    ['', 'You’ve washed that bowl three times.', 'It keeps my hands busy.', 'Then here are eleven more. I ran an inn, dear. I know what a busy pair of hands is for.'],
    ['You used to pour drinks at your inn. Did you ever stop pouring for a fellow?', 'Not soon enough. There was one with your sort of shoulders. I think about him.', 'I’d have been angry with you, if you’d stopped me. And I’d have come back sober to say thanks.', 'Would you? ... Pass me that cloth. No, it’s only the steam.']],
  'dolsoe+gapdol': [
    ['', 'So what do you do, when it starts talking to you? The wanting?', 'I tell it, “not today.” I don’t say never. Never’s too big for me.', '“Not today.” Ha. I can lift that one.'],
    ['Day sixty. You?', 'Day twelve. It was day thirty before. Don’t clap.', 'I wasn’t going to clap. I was going to say I’ll walk home with you.', 'It’s the other direction, you know.', 'I know where it is. I’m going that way.']],
  'dolsoe+kkeutsun': [
    ['Morning, Kkeutsun.', '... You said it first! Nobody ever says it first!', 'Did I? Well. You looked like someone it was morning for.', 'I’m going to think about that until lunch.'],
    ['', 'I saved you the warm seat. You were rubbing your knee yesterday, so I noticed.', 'You notice everybody. Who’s noticing you?', 'Oh, I don’t need ... um.', 'Sit in the warm seat, Kkeutsun. I’ll sit by the draught. We’ll swap when the soup’s done.']],
  'dolsoe+samwol': [
    ['You all right? You’ve been hitting that same bit of ground for a while.', 'It’s got a stone in it.', 'Is that what we’re calling it? Give me a go. ... Take that, stone.', 'Hah! You swing like a man rowing a boat.'],
    ['The river took your field. I grew up on that river. I feel like I should say sorry for it.', 'It’s not yours to be sorry for.', 'I know. I’m saying it anyway.', '... Nobody’s ever said it. All right. Tell the old brute I’m still cross, but I’ll come and look at it. With you.']],
  'boksun+mandeok': [
    ['You always cough before you come round the corner. Is it your chest?', 'My chest is fine! I cough so that you’ll know I’m coming.', '... Every time?', 'Every time. It’s no trouble. I’ve got plenty of coughs.'],
    ['', 'I had a daughter-in-law’s seat at my table once, and it’s been empty a good long time. You needn’t call me anything. But it’s a good seat.', 'What would I have to do?', 'Do? Nothing. Eat. Complain about the soup, if you like.', 'I’ve never been allowed to complain about soup. Can I practise?']],
  'boksun+suni': [
    ['There’s a sparrow asleep in your bundle, Suni.', 'What? Oh no. Is she packing, or am I?', 'I think she thinks it’s a nest.', 'Well, I can’t pick it up NOW. I’ll just have to leave it there.'],
    ['You laughed at supper, and I didn’t flinch. I waited for it, and it didn’t come.', 'Was I too loud? I can be quieter! I can do three kinds of quiet!', 'No! I mean, please stay loud. I’m learning that loud can be happy.', 'Then I’m going to tell you about the goat. It’s a very loud story. Hold my hand for the first bit.']],
  'boksun+chilbok': [
    ['', 'You check the doors, too. I saw you. Twice at night, once in the morning.', 'You only know that if you’re checking them as well.', '... We could split it. You do the front, I’ll do the back?', 'And then we could each do it once. Imagine all the spare time.'],
    ['I heard boots, and I looked for you before I looked for the way out.', 'I looked for you, too. I thought, if she’s staying, I’m staying.', 'I was only staying because you were!', 'Ha! So nobody was brave, and we both stayed anyway. That’ll do me.']],
  'boksun+okbun': [
    ['', 'Who told you to carry both of those jars?', 'Nobody. I just thought that I should.', 'Put one down. There. Did the sky fall in?', 'No ... it’s still up there.'],
    ['I said no to someone today! They wanted me to stay late, and I said no, and then I hid in the pantry.', 'The pantry! I did my best no’s from a pantry. I’m proud of you.', 'Does it get easier?', 'It gets shorter. My first one took the whole afternoon. Now it’s only the one word.']],
  'boksun+gapdol': [
    ['', 'Knock knock! ... You’ve gone white. I’m sorry. That’s the worst joke for you, isn’t it?', 'It’s the knocking. You can tell it without the knocking.', 'Then how about this. “Somebody’s politely waiting outside.”', '... Who’s politely waiting outside? Oh, I like that one much better.'],
    ['You gave your whole pay to Eun to look after. In front of everybody.', 'My ears went red, didn’t they?', 'Very. I thought it was the bravest thing I’d seen all month.', 'Me? Brave? ... You know, I’ve been called lucky, and I’ve been called stupid. I’m going to go and sit with “brave” for a bit.']],
  'boksun+kkeutsun': [
    ['', 'Good morning, Boksun. Good morning, Miyeok. Good morning, Kimchi Stew.', 'You know their names?', 'Of course. They told me. Well, you told them, and I was behind the jars.', 'You can come out from behind the jars, you know. They like you.'],
    ['We’re both very quiet. Do you ever worry that we’ll sit here and nobody will say anything?', 'I was just thinking how nice it was.', '... So was I.', 'Shall we do it again tomorrow? I’ll bring the crumbs.']],
  'boksun+samwol': [
    ['I heard you shouting at the crows. I went inside for a bit.', 'I frightened you. I didn’t mean ... it was only the crows.', 'I know. I told my feet it was only the crows. They’re slow learners.', 'So am I. I’ll shout from the far end. No. I’ll put up a scarecrow, and let him do the shouting.'],
    ['', 'I was angry today, and I came to sit by you, and it just went out. Like a lamp. What did you do?', 'Nothing. I was shelling beans.', 'Well, don’t stop. Give me half.', 'You’re pulling them very hard, Samwol. There. Gently. They come out on their own.']],
  'mandeok+suni': [
    ['', 'Grandfather, what if they don’t like the new sign? What if it falls down? What if it’s spelled wrong?', 'Then we’ll put it up again, and spell it right.', '... That’s the whole plan?', 'It’s held up a lot of roofs, that plan.'],
    ['You’ve got your bundle out again.', 'Only to look at it! I heard there might be no rice next year, and then I thought, what if, and what if ...', 'I’ve seen seventy years of next years. I was frightened of nearly all of them. Sit. Read me something.', 'It’s only the soup list.', 'Good. I like how that one ends.']],
  'mandeok+chilbok': [
    ['You were in the hedge again, son.', 'I was ... checking the hedge.', 'And how is it?', 'Prickly. Um. Were you going to stand there the whole time?', 'I’ve got nowhere to be. I’ll look at the hedge from this side.'],
    ['', 'You went to the magistrate on your own two feet. How did you make your knees do it?', 'I didn’t ask them. I told them we were only going as far as the gate. Then only to the door.', 'And then?', 'Then we were inside, and it was too late for them to argue. Next time you need to go, bring my knees along with yours.']],
  'mandeok+okbun': [
    ['', 'Your broom’s in my way.', 'Your pot’s in the way of my broom.', 'I’ve run a kitchen since before you had a beard.', 'I was born with this beard. ... Is that barley tea?', 'It might be. Move the broom.'],
    ['Okbun. The other day you were hard on that boy about the mud.', 'He tracked it through twice!', 'He did. I was hard on my own son over less. I’d give a good roof to have that day again.', '... I’ll make him a honey cake. A small one. Don’t you go telling people I’m soft.']],
  'mandeok+gapdol': [
    ['', 'You and me, grandfather. Both sent off, and both let back in. We should have a handshake.', 'I don’t do handshakes. I do sweeping.', 'Then hand me a broom. That’s our handshake.', 'Hm. You missed a bit.'],
    ['I’ve paid the last of it. The whole debt. I’ve got the paper here, and I read it myself.', 'You READ it? You paid it AND you read it?', 'You’re shouting, boy.', 'I’m going to tell the whole road! Somebody finished paying! It can be DONE! Do you know what that does to a fellow like me?']],
  'mandeok+kkeutsun': [
    ['', 'It’s your wife’s birthday today, isn’t it? You told a customer, last spring. I was sweeping.', 'You remembered that? I hardly said it out loud.', 'I brought a flower. I didn’t know which kind she liked, so I asked the lady at the end of the road, and she knew.', '... Bellflowers. Yes. That’s the one.'],
    ['Somebody walked in front of you in the queue, and you let him.', 'I didn’t mind.', 'I did. I minded a good deal. I said, “There’s a lady standing here.” I was a bit loud about it.', 'I heard you. Everybody heard you! Nobody’s ever been loud about me before.']],
  'mandeok+samwol': [
    ['Seventy years I’ve been bad-tempered before breakfast. I recognise the look.', 'What’s the cure?', 'Breakfast.', 'Hah. ... Is there any left?'],
    ['', 'They all say it’ll grow back. You don’t say it.', 'I’m a roofer. When a roof goes, it’s gone. You can make another one, but it’s another one.', 'So what do you do about the old one?', 'You tell somebody what a good roof it was. Go on. Row one. What was in it?']],
  'suni+chilbok': [
    ['How many ways out of this village did you count?', 'Four. Five if you can swim. You?', 'Four. I never thought of swimming!', 'It’s a lot of ways out. ... Funny. I haven’t checked them since Tuesday.'],
    ['', 'If I ever run, you’d better come and fetch me.', 'What if we both run at the same time?', 'Then we’d run into each other, wouldn’t we? We always go for the same bush.', 'All right. Bush first, then home. That’s the rule.']],
  'suni+okbun': [
    ['', 'You’ve used the wrong ladle, dear.', 'I’m sorry! In my sixth village it was the flat one! In my eighth you weren’t allowed to touch it at all!', 'Well, in this kitchen there’s a hook with your name on, and that ladle hangs there. So now you know.', '... With my NAME on?'],
    ['Aren’t you ever scared it’ll all go wrong again? Like the inn?', 'It did go wrong. And here I am, telling you to stir. Keep stirring.', 'So the worst thing happened, and then ... there was soup?', 'There generally is, if somebody puts the pot on. You’re letting it catch at the bottom.']],
  'suni+gapdol': [
    ['', 'I’ll bet you ... no. No, I won’t bet you. I’ll just tell you. I think it’s going to rain.', 'I THINK so too! What do we win?', 'Nothing! We just get wet!', 'That’s the best game I’ve ever played.'],
    ['Do you ever think, “what if this is as good as it gets, and I ruin it”?', 'Every morning, right after I wash my face.', 'What do you do?', 'I come in and look for you, because you’ll be thinking it too. And then it’s funny.']],
  'suni+kkeutsun': [
    ['I’m writing down everybody in the village. How do you spell yours?', 'With two K’s. You’re putting me in it?', 'You’re on page one! You told me where the well was. You were the first person who talked to me.', 'I didn’t think you’d heard me.'],
    ['', 'I got a bit tired of looking after everyone today. Is that awful?', 'It isn’t awful, it’s a holiday! I’ve just made it up. It’s Kkeutsun Day. You’re not allowed to wash anything.', 'What do I do instead?', 'We’re going to see if the frog’s in. I’ve packed rice cakes. This is a GOOD bundle.']],
  'suni+samwol': [
    ['', 'Who planted these in a zigzag?', 'Me. I thought it looked cheerful. Are you angry? You look angry. Is that your angry face?', 'That’s my face. I’m thinking. ... They’ll get more sun like that, you daft girl.', 'So it’s a clever zigzag!'],
    ['You go down to the river at night. I heard your door.', 'Somebody’s got to watch it.', 'I got so scared, thinking about it, that I couldn’t sleep either. Then I thought, Samwol’s watching. And I went right off.', '... You slept because I was there? Huh. Then it’s not only foolishness, is it?']],
  'chilbok+okbun': [
    ['Um. Somebody’s been in the kitchen. There’s a bowl of rice gone.', 'I know. I left it out. I heard you up in the night.', '... You’re not going to ask why I didn’t ask?', 'I kept an inn. Hungry’s hungry. There’ll be one every night, on the left.'],
    ['', 'The magistrate’s man came by for tea. I told him you were in the back, and that you were with me.', 'You told him I was HERE?', 'I did. I said, “That’s Chilbok, he works with us, he likes his tea too hot.” And he said good afternoon, and went.', 'That was it? ... He just knows my name now, and it was fine?']],
  'chilbok+gapdol': [
    ['', 'What’s the best place you ever hid?', 'A pickle jar. A big one. For three hours.', 'You win. I once hid from a fellow by standing behind a very thin tree and thinking tall.', 'Did it work?', 'It did not!'],
    ['You could have left by the back, when those dice fellows came in.', 'I nearly did. Then your dog sat on my foot.', 'He does that. I didn’t tell him to.', 'Well, tell him thank you. I’ve never been so glad to be stuck.']],
  'chilbok+kkeutsun': [
    ['How do you do it? Walk past people so they don’t see you? I’ve been trying for nine years!', 'I don’t do it on purpose.', 'Oh. ... I’m sorry. That was a stupid thing to be jealous of.', 'It’s all right. You saw me just now. And you’re very easy to see, by the way. It’s the socks.'],
    ['', 'I ran out of good mornings today. I got to four, and then I just sat down.', 'Then I’ll do the rest. GOOD MORNING! Good morning, sir! Good morning, goose!', 'Chilbok! They’re all looking at you!', 'Let them look! ... Huh. Did you hear that? I said let them look.']],
  'chilbok+samwol': [
    ['', 'Is that you in my beans?', 'No.', 'The beans just said no.', 'They’re very honest beans. ... There were men on the road. I’ll come out in a minute.', 'Take your time. Mind the shoots.'],
    ['Weren’t you scared, shouting at the tax man?', 'I was too angry to be scared. That’s not the same as brave.', 'I’m too scared to be angry. Between us we’d make one sensible person.', 'Hah! Stand next to me, then. You tell me when to stop, and I’ll tell you when to stay.']],
  'okbun+gapdol': [
    ['There were nineteen coins in this dish, and now there are nineteen coins in this dish.', 'You counted them because I walked past.', 'I counted them because I count everything. I counted your buttons. You’ve lost one. Give me the shirt.', '... You’re going to sew it? Just like that?'],
    ['', 'Your old friends came by. They asked if you’d lend them something. I told them the purse was shut.', 'What did they say?', 'They laughed at me. I’m good at being laughed at. I just kept on standing in the doorway.', 'You stood in my doorway. ... Twenty years of an inn, and nobody ever did that. Sit down. You’re having the big bowl.']],
  'okbun+kkeutsun': [
    ['Four bowls, four spoons, and there are five of us. Who’s left themselves out again?', 'I can eat after.', 'Not in my kitchen. There’s a fifth bowl. It’s got a blue rim, and it’s yours, and I’ll be counting it.', 'Blue’s my favorite. How did you know?'],
    ['I was sharp with you this morning, about the steam.', 'It’s all right. You had that crease, just here. You get it when you’re missing the inn.', 'You can see that?', 'I can see most things from the back. I put the kettle on when I saw it. It should be ready now.', 'Oh, come here, you dear girl.']],
  'okbun+samwol': [
    ['', 'You counted my beans.', 'There were two hundred and six.', 'I KNOW how many there were. ... Two hundred and six. I’d got the same.', 'Well then. I believe we’re going to get along.'],
    ['We’re a pair, aren’t we? You slam the gate, and I slam the pots.', 'I had good reason to.', 'So did I. I’ve had good reason for ten years. It’s a very heavy thing to cook with.', '... Budge up. I’ll dry. We’ll slam that last one together, and then we’ll leave it.']],
  'gapdol+kkeutsun': [
    ['So the turtle says to the innkeeper ... oh, never mind. Nobody’s listening.', 'I am. What did the turtle say?', '... You’ve heard this one. You’ve heard it every day since I came.', 'I like how you do the turtle.'],
    ['You look worn through. Who’s been looking after you?', 'I’m only a bit tired. I can’t think of anything nice about today.', 'Then I’ll go first. The bowl you washed didn’t have a chip in it. The cat sneezed. And there’s a tomorrow, and I heard it’s got strawberries.', 'Who said it’s got strawberries?', 'I did. I’m going to go and pick them.']],
  'gapdol+samwol': [
    ['You nearly smiled.', 'I did not.', 'It was the third joke. It always gets them. I saw a corner go up.', 'That was the wind.'],
    ['', 'You planted that whole row, and it came up. You looked surprised.', 'I’ve never put something in the ground and got it BACK before. Usually I put it down and it’s gone.', 'It isn’t luck. It’s water, and turning up.', 'Water, and turning up. Can I do another row?', 'You can do ten.']],
  'kkeutsun+samwol': [
    ['', 'You’ve been standing there with that water for ages. Why didn’t you say?', 'You were busy being angry. I didn’t want to interrupt.', '... Next time, interrupt. That’s an order. No, sorry. That’s a please.', 'All right. Here’s your water. Your hands are hot, aren’t they?'],
    ['I made you something. It’s a list of the rows you told us about. I remembered them all.', 'All four hundred?', 'You only told us sixty-one. But I left space.', '... Sit down. Get your pencil. Row sixty-two was barley, and my mother sang to it.']]
};

// When somebody thinks about leaving, and when they go. `sign`: what you notice first. `say`: what they tell you if you
// ask. `stays`: they decide not to go. `bye`: they've gone. `news`: word from the road. `back`: they've come home.
// `letter`: they've settled somewhere else, and wrote. Not everybody does.
window.TOWN_ROAD = {
  dolsoe: { sign: 'Dolsoe has been standing at the river, watching the boats go down.', say: 'I keep thinking I’m going to let you all down. It might be easier to go before I do.',
    stays: 'Dolsoe is back at the table. “I watched the boat go,” he says. “I found I wasn’t on it.”', bye: 'Don’t wait supper for me. I need to find out if I can stand up on my own, without everybody holding their breath. It was the best table I ever sat at.',
    news: ['Someone saw Dolsoe on a ferry, holding the rope and humming.', 'Dolsoe asked a boatman how everyone was, and then said not to mention it.'], back: 'I stood up on my own for a while. It’s all right. It’s lonely, though. Is there still room at the table?',
    letter: 'I’m on my brother’s ferry. He cried, and then he put me to work. Some days are day one again. But I tell people there’s a table upriver where nobody counts your days for you. I thought you’d want to know I kept the blanket.' },
  boksun: { sign: 'Boksun has given her sparrows a whole week’s crumbs at once.', say: 'I’ve only ever left a place by running. I’ve been wondering if I could leave one by walking.',
    stays: 'Boksun has bought a new latch for her door. “It’s for keeping,” she says.', bye: 'I’m not running this time. I’m walking, and I shut the door myself, and I left it nice. Please feed Miyeok. Thank you for knocking.',
    news: ['Boksun is staying with some weavers. They say she sings when she thinks they’re out.', 'A sparrow turned up with a bit of blue wool in its nest. Weavers’ wool.'], back: 'I wanted to see if I’d be brave enough to go. I was. So now I’d like to see if I’m brave enough to come back.',
    letter: 'I have a room in a house of weavers, and there are nine of us. Last week a new girl came and wouldn’t open her door. I sat down outside it. I knew what to do, you see. Somebody did it for me.' },
  mandeok: { sign: 'Mandeok has been oiling his old thatching tools.', say: 'They need a roofer over the hill. I’ve a few good roofs left in me, and I don’t want to end up sitting in a corner here, being looked after.',
    stays: 'Mandeok’s tools are back on their hook. “They can do their own roof,” he says. “Mine’s here.”', bye: 'There’s a village over the hill with rain in its beds. I’ve got to go while my knees still will. You gave an old man his mornings back. I shan’t forget it.',
    news: ['There’s a new roof over the hill, as neat as a braid.', 'Mandeok told a carter that the roosters over there are no competition.'], back: 'The roof’s done. It’s a good one. But there’s nobody over there to have rice water with. Have you still got my broom?',
    letter: 'Eleven roofs now, and a lad to carry the straw. He holds it like a wet cat. I tell him what my father-in-law told me. They’ve given me a house. In the mornings I say good morning to my wife, and then to all of you.' },
  suni: { sign: 'Suni’s bundle is sitting by the door again.', say: 'It’s been so good here that I keep waiting for it to stop. If I go now, it stays good. That makes sense, doesn’t it?',
    stays: 'Suni’s bundle has gone back to being a pillow. “It’s lumpy,” she says, “but it’s staying.”', bye: 'I know. I know you said. But I heard there’s a twelfth village, and my feet went all funny. I’m saying goodbye properly this time! I’ve never done one before. Was that all right?',
    news: ['Suni taught a whole ferry the goat song.', 'Someone’s been painting little pictures under the signs on the north road.'], back: 'The twelfth village was nice! It was. I got all the way to supper, and then I looked for the seat next to yours. Can I have it back?',
    letter: 'I’m a teacher!! I teach the little ones their letters, with the hats and the sore feet. When a new child comes, I save them a seat. It’s your seat, really. I just moved it. P.S. I wrote this all MYSELF.' },
  chilbok: { sign: 'Chilbok has been sleeping with his shoes on.', say: 'New men came to the magistrate’s. I don’t know their faces. My head knows it’s paid. My legs have started packing.',
    stays: 'Chilbok is barefoot this morning, and whistling. “Legs voted,” he says. “We’re staying.”', bye: 'SOCKS! ... I said that I’d shout it, so I’m shouting it. I couldn’t make them stop this time. It wasn’t you. You stayed the whole time.',
    news: ['A fellow with odd socks helped push a cart out of the mud, and was gone before anyone could thank him.', 'There was whistling by the bridge last night, and all the dogs sat down.'], back: 'I ran until I got to somewhere quiet, and then I thought, what am I running from? I couldn’t think of one thing. So I turned round. Took me ages. I’d gone really far.',
    letter: 'I’m at my sister’s. I sleep with my shoes OFF. Her little ones think I’m funny. When boots go by I still jump, and the smallest one holds my hand and says “the whole time, uncle.” I taught her that. You taught me.' },
  okbun: { sign: 'Okbun has been counting the bowls, and then counting them again.', say: 'There’s an inn for sale, down by the crossing. It’s small. I’m too old for it. I’ve thought about it every night this week.',
    stays: 'Okbun has torn up the letter about the inn. “It had a damp cellar,” she says. “And none of you in it.”', bye: 'I’ve taken the inn. Somebody has to feed those ferrymen. I’ve left the bowls clean and there are twenty-three. If there are ever twenty-two, I shall know.',
    news: ['There’s soup at the crossing now, and nobody leaves hungry or owing.', 'Okbun threw out a table of rude guests. The ferrymen clapped.'], back: 'Well, I had my inn. I ran it properly, and I sold it for a fair price to a girl with sense. And I still set out one bowl too many every night. So here I am with the bowl.',
    letter: 'The inn is full, and the books are spotless. My old friends turned up. I charged them the full price! There’s a room here that I never let, in case one of you comes by. Bring your own socks, the floor’s cold.' },
  gapdol: { sign: 'Gapdol has gone quiet. He hasn’t told a joke in two days.', say: 'It’s too close here. The dice house. I can hear it through the wall, and it’s half a mile away. I don’t know if I can get well this near to it.',
    stays: 'Gapdol told all three jokes at breakfast. “I’m staying,” he says. “You people need me.”', bye: 'I have to go where I can’t hear it. I didn’t take anything. Count it, please, I want you to be able to say so. If I get it beaten, you’ll hear a flute.',
    news: ['Somebody’s mending nets on the coast and telling a joke about a turtle.', 'A pedlar heard a flute at a wedding down south. It was a bit rusty, but it was good.'], back: 'I went and got a long way from it. And you know what? It turns out I’d brought it with me. So I might as well fight it where the soup’s good.',
    letter: 'A hundred days. I wrote it big so you could see it from there. I play at weddings again, and they pay me, and I give it to the priest to hold before I’ve even put the flute down. I’ve got a fifth joke. It’s about you.' },
  kkeutsun: { sign: 'Kkeutsun has been learning the names of everyone on the ferry.', say: 'There’s a house where the old people go, when they’ve nobody. No one there knows anyone’s name. I keep thinking about it. But I’d hate for you to think I didn’t like it here.',
    stays: 'Kkeutsun is in the front seat at breakfast. “I thought about it,” she says. “I’d like to be known a bit longer.”', bye: 'I wanted to slip out quietly, and then I thought, no, I’m somebody, so I should say it. Goodbye! I’m going now! You all saw me the very first day. I’m going to go and do it for them.',
    news: ['The house on the hill has all its lamps lit. They say the new girl knows everyone’s birthday.', 'An old man on the ferry said, “She called me by my name,” and then he said it again.'], back: 'They’ve got two more helpers now, and I taught them all the names. So I came to see if you still knew mine.',
    letter: 'There are thirty-one people here, and I know all their names, and their mothers’ names. They saved me the seat up front. I didn’t even have to be asked twice. I say good morning to you, too, out of the window. I hope it gets there.' },
  samwol: { sign: 'Samwol has been looking up the valley, to where her field was.', say: 'The water’s gone down. My field’s still under there somewhere. I can’t tell if I want to go and dig it out, or just shout at it.',
    stays: 'Samwol has planted something new by the gate. “It takes years,” she says. “So I suppose I’m here for years.”', bye: 'I’m going to see to my field. It might be all stones. I’ll be cross every day, and I’ve got to do it anyway. I’ve put your beans in straight. Don’t let anybody tread on them.',
    news: ['There’s smoke up the valley, where nobody’s lived since the flood.', 'A miller heard someone up there, shouting at the river. He says that it sounded friendly.'], back: 'It was all stones. Four hundred rows of stones. I sat down and had a proper cry, and then I wanted your awful soup. So.',
    letter: 'Nine rows. It’s mostly stones, but I got NINE ROWS up. Two other families have come back as well. I lost my temper at one, and then I went back and said sorry before dark. The river’s being good. I’m sending you beans. They’re the first ones.' }
};

// What you can say to someone who's thinking about leaving, and what they answer. The first is the one that helps.
window.TOWN_STAY = [
  ['I’d love it if you stayed. And if you have to go, you’ll go with our love.', 'You’re not going to talk me out of it? ... Huh. That makes it harder to go, you know. Let me sleep on it.'],
  ['After everything we’ve done for you?', 'I know what you’ve done. I count it every night. That’s part of what’s so heavy.'],
  ['Go on, then. You won’t get far.', 'I’ve heard that one before. I got quite far, that time.']
];
