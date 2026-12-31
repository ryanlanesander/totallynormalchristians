// The helpers' stories: what weighs on each of them, what they tell you, and what helps.
// Every talk is { say, fact, replies }, where each reply is [what you say, what they answer] and the FIRST one is the
// one that encourages them (the game shows them in a mixed order). `chats` are lighter things they share on a good day.
// `talks` are heard in order, one for each low day; after that, `again` comes up on later low days.
window.TOWN_HEARTS = {
  dolsoe: {
    loves: 'blanket',
    chats: ['Dolsoe grew up on a ferry boat and can name every bend in the river.', 'After all those nights under bridges, a warm blanket feels like treasure to Dolsoe.', 'Dolsoe hums when the work is going well. It’s always the same song.'],
    talks: [
      { say: 'I drank last night. Forty-one days, and I drank. I didn’t want you to smell it on me.', fact: 'Dolsoe is trying to stop drinking.', replies: [
        ['Thank you for telling me. I’m still glad you’re here.', 'You’re not sending me off? ... Then today is day one. I can do a day one.'],
        ['You promised you were done with that.', 'I know what I promised. I know it better than anybody.'],
        ['Just use more willpower next time.', 'If it was only that, I’d have quit ten years ago.']] },
      { say: 'It’s the evenings. The work stops, it gets quiet, and my feet start walking to the tavern on their own.', fact: 'Quiet evenings are the hardest part of Dolsoe’s day.', replies: [
        ['Come eat supper with us in the evenings.', 'Every evening? You’d get sick of me. ... What time?'],
        ['Then go to bed early.', 'I’ve tried. The ceiling and I know each other pretty well.'],
        ['I’ll give you more work so you’re too tired.', 'Tired isn’t the same as all right, you know.']] },
      { say: 'My brother runs the ferry now. I told him I’d visit once I was fixed. That was six years ago.', fact: 'Dolsoe has a brother on the ferry who hasn’t heard from him in six years.', replies: [
        ['You don’t have to be fixed to be loved.', 'Huh. ... Maybe I’ll write him a letter. Just a short one.'],
        ['Better wait until you’re sure you won’t drink again.', 'Yeah. That’s what I’ve been doing. Waiting.'],
        ['He’s probably forgotten about it by now.', 'That’s sort of what I’m afraid of.']] }
    ],
    again: { say: 'I walked past the tavern today. I didn’t go in. But I stood there a good long while.', replies: [
      ['You walked on, and then you told me. That’s two brave things.', 'Two! I’d only counted the one. Thanks, friend.'],
      ['You shouldn’t even walk down that street.', 'It’s the only street, boss.'],
      ['So nothing happened. Back to work, then.', 'Right. Nothing happened. Sure felt like something.']] }
  },
  boksun: {
    loves: 'lantern',
    chats: ['Boksun can carry two full water jars without spilling a drop.', 'Boksun sleeps better with a little lantern burning by the door.', 'Boksun is teaching the sparrows to eat from her hand. One of them does.'],
    talks: [
      { say: 'Somebody shouted by the cart this morning and I dropped a whole bowl. At home, shouting meant you’d better hide.', fact: 'Boksun was hurt by her own family.', replies: [
        ['That should never have happened to you. You’re safe here.', '... Nobody ever said that first part before.'],
        ['Families fight. I’m sure they meant well.', 'No. They didn’t. Never mind, I’ll sweep up the bowl.'],
        ['Don’t worry about the bowl, it was cheap.', 'It wasn’t really about the bowl.']] },
      { say: 'My father always said I made him do it. If I’d been quicker, or quieter... Do you think that’s so?', fact: 'Boksun was told that it was all her fault.', replies: [
        ['No. It was never your fault.', 'Say it again? ... I think I need to hear it a few more times.'],
        ['Well, what did you do to make him angry?', 'I burned the rice once. I think I’ll go and wash the jars now.'],
        ['Try not to think about it.', 'I do try. It thinks about me.']] },
      { say: 'My aunt found out where I am. She says a good daughter would come home and forget it all.', fact: 'Boksun left home, and she gets to decide who knows her door.', replies: [
        ['You decide who comes to your door. We’ll stand with you.', 'My door. Yes. I like the sound of it shutting.'],
        ['Maybe you should go back and make peace.', 'I can’t. I thought you understood that.'],
        ['I’ll tell her to stop bothering you, right now.', 'Please don’t. I’d like to be asked first, for once.']] }
    ],
    again: { say: 'I dreamed I was back in that house. I know I’m not. My hands don’t seem to know it yet.', replies: [
      ['Take all the time you need. I’ll sit with you.', 'Just sitting is good. ... There. They’re getting steadier.'],
      ['It was only a dream.', 'It wasn’t always only a dream.'],
      ['You should be over it by now.', 'I thought so too. That’s what makes it worse.']] }
  },
  mandeok: {
    loves: 'tteok',
    chats: ['Mandeok was a roof thatcher for thirty years. Half the village stayed dry because of it.', 'Mandeok’s wife used to make rice cakes on market days. One bite brings it all back.', 'Mandeok gets up before the rooster, and is a bit smug about it.'],
    talks: [
      { say: 'The moneylender’s boy came by. I borrowed for my wife’s medicine. She’s gone, and the debt is still here.', fact: 'Mandeok borrowed money for his late wife’s medicine.', replies: [
        ['I’m so sorry. Tell me about her.', 'Her? ... She laughed like a goose. Oh, you’d have liked her.'],
        ['How much do you owe?', 'Enough that I don’t say the number out loud.'],
        ['You should never borrow from those people.', 'And what would you have done, with her lying there?']] },
      { say: 'I paid him all summer and the number went UP. I’m ashamed to say it, but I can’t read the paper I signed.', fact: 'Mandeok can’t read the loan paper he signed.', replies: [
        ['There’s no shame in that. Let’s read it together.', 'Together. ... Wait. Read me that line about interest again?'],
        ['You signed something you couldn’t read?', 'I did. An old fool, that’s what I am.'],
        ['Just keep paying and it’ll work out.', 'That’s what the moneylender says too.']] },
      { say: 'He agreed to a fair amount! But it’ll take me two years. I’m old. I don’t like being a burden that long.', fact: 'Mandeok is paying off a fair debt, bit by bit.', replies: [
        ['You’re not a burden. You’re one of us.', 'One of us. Hm! Then hand me that mallet, one of us has work to do.'],
        ['Two years will go by quickly.', 'At my age that’s not the comfort you think it is.'],
        ['Work harder and you’ll be done sooner.', 'These hands only have the one speed left.']] }
    ],
    again: { say: 'It’s her birthday today. I set out two bowls this morning before I remembered.', replies: [
      ['Let’s leave both bowls out, and you can tell me a story.', 'Sit down, sit down. Did I tell you about the goose laugh?'],
      ['You’ll feel better if you keep busy.', 'I’ve been busy since dawn. It’s still her birthday.'],
      ['At least she isn’t suffering anymore.', 'No. That’s true. ... I’d still like the bowl to be hers.']] }
  },
  suni: {
    loves: 'book',
    chats: ['Suni has lived in eleven villages and can say “where’s the well?” in every accent.', 'Suni is learning to read, and would love a book to practise with.', 'Suni can walk on her hands, but only when nobody is counting.'],
    talks: [
      { say: 'Everybody laughed at lunch and I didn’t get the joke. I laughed anyway. Then somebody asked me what was funny.', fact: 'Suni worries about not fitting in.', replies: [
        ['I’ve done that too. Come sit by me tomorrow.', 'You have? YOU? ... All right. I’ll save you a spot. No, wait, you save me one.'],
        ['You should try harder to join in.', 'I tried so hard my face hurt.'],
        ['Nobody noticed, I’m sure.', 'They did notice. That was sort of the whole trouble.']] },
      { say: 'I always change how I talk to match a new place. I’ve done it so often I forget which one’s mine.', fact: 'Suni changes how she talks to match every new village.', replies: [
        ['I’d like to hear whichever one feels like home.', 'It’s a bit loud, and it’s got a lot of “aigo” in it. You asked for it!'],
        ['You sound perfectly normal to me.', 'Good. That’s good. I worked really hard on normal.'],
        ['You’ll learn to talk like us soon.', 'Right. One more to learn, then.']] },
      { say: 'I still keep my bundle packed. It’s not that I want to go. It just hurts less if I’m the one who’s ready.', fact: 'Suni kept a bundle packed, in case she wasn’t wanted.', replies: [
        ['There’s a place for you here, packed or not.', '... I might take out one shirt. Just one. We’ll see how the shirt likes it.'],
        ['Unpack it. That’s silly.', 'It isn’t silly. It’s happened eleven times.'],
        ['Well, let me know before you leave.', 'Oh. So you think I’ll leave too.']] }
    ],
    again: { say: 'There’s a new person at the well and everyone likes them already. It took me weeks. Is that a mean thing to feel?', replies: [
      ['It’s not mean. And nobody here takes your place.', 'My place. I have a place! All right, I’m going to go and say hello.'],
      ['Yes, a little. Be nicer.', 'I knew it. I shouldn’t have said anything.'],
      ['Then make sure they like you more.', 'That sounds exhausting. I’m tired just hearing it.']] }
  },
  chilbok: {
    loves: 'socks',
    chats: ['Chilbok owns nine socks. Not nine pairs. Nine socks.', 'New socks make Chilbok happier than money does.', 'Chilbok can whistle so well that dogs come and sit down.'],
    talks: [
      { say: 'Two of the magistrate’s men walked by and I hid in the ice house. That’s why my eyebrows are frosty.', fact: 'Chilbok is afraid of the magistrate’s men.', replies: [
        ['You must have been scared. You can tell me why, or not.', 'Not yet. But ... thanks for the “or not.”'],
        ['What did you do?', 'See, that’s how THEY say it too.'],
        ['Only guilty people hide.', 'Is that so? Then I guess you’ve made up your mind.']] },
      { say: 'In the hungry year I took a sack of rice from a storehouse. My little sisters hadn’t eaten. They’re grown now. I’m still running.', fact: 'Chilbok took a sack of rice in the hungry year, to feed his sisters.', replies: [
        ['You’ve carried that alone a long time. Thank you for trusting me.', 'My knees are shaking. But my chest feels lighter. Is that normal?'],
        ['Stealing is stealing.', 'I know. I tell myself so every night.'],
        ['Forget it. Who cares about one sack?', 'Somebody had to go without it. I care.']] },
      { say: 'I want to go and pay for that rice. But I’ve seen how they treat people with bundles. What if they don’t listen?', fact: 'Chilbok wants to pay back the rice and stop running.', replies: [
        ['I’ll walk in with you, and I’ll stay the whole time.', 'The whole time? Then let’s go before my feet change their mind.'],
        ['Just explain it nicely. They’ll be fair.', 'Maybe with you, they would.'],
        ['Keep your head down and they’ll never know.', 'I’ve had my head down for nine years. My neck hurts.']] }
    ],
    again: { say: 'It’s paid. I’ve got a receipt and everything! And I STILL jumped into a bush when I heard their boots.', replies: [
      ['Being afraid that long leaves a mark. It’s all right.', 'Yeah. The bush was nice about it too, actually.'],
      ['But you’ve got nothing to be afraid of now!', 'I know. Somebody should tell my legs.'],
      ['People will think you’re strange.', 'They’ve seen my socks. That ship has sailed.']] }
  },
  okbun: {
    loves: 'bowl_redbean',
    chats: ['Okbun ran an inn once, and still counts everybody’s bowls.', 'Okbun says red bean bingsoo is the only good thing about getting older.', 'Okbun can tell who tracked in the mud. She always knows.'],
    talks: [
      { say: 'I bought lunch for some old friends who came by. They only come when they need something. I keep buying it.', fact: 'Okbun’s old friends take advantage of her.', replies: [
        ['You deserve friends who come for you.', 'For me? With nothing in my hands? ... What a thought.'],
        ['You’re too soft on people.', 'So I’m the trouble. Yes, they say that too.'],
        ['That was kind of you!', 'Was it? It didn’t feel like kindness. It felt like paying.']] },
      { say: 'They were with me at the inn. They ran up bills, laughed at me in my own kitchen, and when it went under they said I’d been stupid.', fact: 'Okbun lost her inn after her friends used her and mocked her.', replies: [
        ['They treated you badly. You weren’t stupid to trust.', 'I’ve been cross at myself for so long. I might try being cross at them.'],
        ['You should have kept better books.', 'My books were spotless, thank you very much.'],
        ['I’d have thrown them all in the river.', 'Ha! ... It’s funny. I still wouldn’t, and I still miss them.']] },
      { say: 'They’re back, asking for coins. I’ve practised saying no all morning. I said it to a cabbage.', fact: 'Okbun is learning to say no.', replies: [
        ['You can say no, and I’ll be right beside you.', 'NO. How was that? Better than the cabbage? Good. Stay close.'],
        ['Give them a little, so they’ll go away.', 'I always do. They always come back.'],
        ['Let me handle it for you.', 'No. ... Oh! I just said it! But I’d still like to do this one myself.']] }
    ],
    again: { say: 'I said no, and I’m proud of it. But the evenings are awfully quiet now. Did I do right?', replies: [
      ['You did. And your evenings are welcome at our table.', 'I’ll bring the bowls. I know exactly how many you own.'],
      ['You could always make up with them.', 'I could. I always could. That was the trouble.'],
      ['Quiet is good for you.', 'Is it? I ran an inn, dear.']] }
  },
  gapdol: {
    loves: 'flute',
    chats: ['Gapdol has named every bingsoo bowl in the shop. The chipped one is Little Turtle.', 'Gapdol used to play the flute at weddings, before he sold it.', 'Gapdol tells the same three jokes. The third one is good.'],
    talks: [
      { say: 'Funny story! I lost my whole pay at dice. ... It’s funnier when I tell it louder.', fact: 'Gapdol can’t stop gambling once he starts.', replies: [
        ['You don’t have to be funny about it with me.', '... I felt sick the whole walk home. I haven’t told anybody that.'],
        ['Ha! Better luck next time!', 'Ha! Yeah. Next time. That’s ... that’s the problem, that one.'],
        ['How could you be so careless?', 'Practice! I’ve had years of practice.']] },
      { say: 'I sold my flute for one last game. Then I borrowed for the next last game. I’ve had about two hundred last games.', fact: 'Gapdol sold his flute for “one last game.”', replies: [
        ['Would it help if somebody held your pay for you?', 'It would. I hate it, but it would. Would you ask Eun for me? No, I’ll ask her myself.'],
        ['Maybe you can win the flute back!', 'Don’t. Please don’t say that. I’ll believe you.'],
        ['Then stop. It’s simple.', 'It’s simple all right. It just isn’t easy.']] },
      { say: 'Thirty days, no dice! And then I played yesterday. One game. So it’s all gone, isn’t it? The thirty days.', fact: 'Gapdol went thirty days without dice, slipped, and started again.', replies: [
        ['Those thirty days still happened. You can build on them.', 'They did happen, didn’t they? I’ve got the calluses to prove it. All right. Again.'],
        ['Yes. You’ll have to start from nothing.', 'From nothing. Good old nothing.'],
        ['One game isn’t a big deal.', 'It is for me. I wish it wasn’t, but it is.']] }
    ],
    again: { say: 'The dice fellows waved at me. I waved back with a spoon and kept walking. My heart was going like a drum.', replies: [
      ['A spoon! I’m proud of you. How are you feeling now?', 'Wobbly. Proud. Hungry. Mostly hungry, so I think I’m all right.'],
      ['You should stop talking to those people.', 'They’re the only ones who knew me before. But yeah. I know.'],
      ['One little game wouldn’t hurt, now you’re better.', 'Oof. No. That’s just how it talks to me at night.']] }
  },
  kkeutsun: {
    loves: 'bowl_strawberry',
    chats: ['Kkeutsun remembers everyone’s name after hearing it once.', 'Kkeutsun had strawberry bingsoo once, years ago, and still talks about it.', 'Kkeutsun is the youngest of nine. Dinner was a race.'],
    talks: [
      { say: 'I said good morning to six people today. I counted. Nobody said it back. Maybe I didn’t say it out loud?', fact: 'Kkeutsun often feels invisible.', replies: [
        ['Good morning, Kkeutsun. I’m glad I found you.', 'Good morning! ... It’s nearly evening. I don’t mind at all.'],
        ['You should speak up more.', 'I thought six was a lot.'],
        ['People are just busy.', 'Yes. They’re usually busy when it’s me.']] },
      { say: 'On the road, people looked at me like I was a puddle. Something to step around. After a while you start stepping around yourself.', fact: 'On the road, people looked right past Kkeutsun.', replies: [
        ['I see you. This place is better with you in it.', 'Better how? No, don’t tell me yet. I want to look forward to it.'],
        ['You can’t let it bother you.', 'Puddles don’t get bothered. That’s how I managed.'],
        ['Some people have it even worse.', 'I know. I met them. They were very kind to me.']] },
      { say: 'Everyone’s making plans for the harvest feast. I’ll wash the dishes. That way I’m there, but not in the way.', fact: 'Kkeutsun offers to wash dishes so she won’t be “in the way.”', replies: [
        ['Come as a guest. I’ll save you a seat up front.', 'Up front! With the food? ... What do people wear up front?'],
        ['That’s so helpful, thank you!', 'You’re welcome. I’m very good at dishes.'],
        ['Suit yourself.', 'Yes. I usually do.']] }
    ],
    again: { say: 'A customer asked for “the other one” today, and pointed past me. It’s small. I know it’s small.', replies: [
      ['It’s not small. You have a name, and we know it.', 'Kkeutsun. With two K’s! Thank you. I’m going to stand a bit taller today.'],
      ['You’re being too sensitive.', 'Probably. I’ll go and be less.'],
      ['Which customer? I’ll throw them out!', 'Oh no, please don’t! They were lovely about the ice.']] }
  },
  samwol: {
    loves: 'bowl_injeolmi',
    chats: ['Samwol was named for the third month, because that’s when you plant.', 'Samwol grew the best soybeans in her valley. One bite of injeolmi bingsoo and she goes quiet.', 'Samwol talks to the seedlings. She’s far more polite to them than to people.'],
    talks: [
      { say: 'I shouted at the boy who stepped on the seedlings. He cried. It was four seedlings. I had four HUNDRED rows, once.', fact: 'Samwol lost her whole field to the river in a flood.', replies: [
        ['Four hundred rows. That’s a lot to lose.', 'Every one of them. ... Nobody’s let me say the number before. I’ll go and find that boy.'],
        ['You can’t shout at children!', 'I KNOW that! You think I don’t know that?'],
        ['They’re only plants, they’ll grow back.', 'Some of them do. Some of them end up in the sea.']] },
      { say: 'I get so angry that my ears ring. Then it’s gone, and everyone’s looking at me, and I’m the only one who’s surprised.', fact: 'Samwol’s temper frightens her as much as anyone.', replies: [
        ['That sounds scary for you, too. What’s it like just before?', 'Hot. In my hands, first. ... Huh. So I’d have a moment, if I watched my hands.'],
        ['Just count to ten.', 'I get to three.'],
        ['Well, people do deserve it sometimes.', 'Don’t hand me that. I’ll use it.']] },
      { say: 'I heard the river last night, and went out to check on it in my nightclothes. It hadn’t moved. I stood there until it got light.', fact: 'Samwol still gets up at night to check on the river.', replies: [
        ['Wake me next time. We’ll check on it together.', 'In the middle of the night? You’re as daft as I am. ... All right. I’ll throw a pebble at your window.'],
        ['It won’t flood again.', 'That’s just what they told us the first time.'],
        ['You need your sleep for work.', 'I do. You tell the river.']] }
    ],
    again: { say: 'The clouds are the wrong colour today. I’ve snapped at three people, and one of them was a scarecrow.', replies: [
      ['Come and look at the sky with me for a minute.', 'Hm. ... It’s only rain, isn’t it? The useful kind. I’d better go and say sorry to that scarecrow.'],
      ['Stop worrying about the weather.', 'I’m a farmer. That’s the whole job.'],
      ['Stay away from people until you’ve calmed down.', 'That’s what I’ve been doing for two years. It doesn’t calm anything down.']] }
  }
};

// What they say back to you over time, how each of them struggles, and what they come up with once they truly trust you.
//   kind: nice things they say to you, one at a time; each is kept on their page
//   pray: how they're remembered at evening prayer once they've opened up
//   hard: what a really bad day looks like, if they have them
//     missing: they don't turn up, and have to be found (`home`: they're indoors; otherwise in the bushes) and talked to.
//       Replies work like the talks above: the first one holds a boundary and shows compassion at the same time.
//     steals: coins go missing. The replies are, in order: let them go with the door open, throw them out, look away.
//       `signs` is the word that reaches you while they're gone, and `back` is what they say when they return.
//   idea: their idea for the shop, and what it changes (patience, tips, guests, peace or cart)
(() => {
  const more = {
    dolsoe: {
      kind: ['You’re the first person who ever asked how day two was going.', 'When I’m on the bridge, I think about supper here. Then I come home.', 'My brother wrote back. I read it out loud to the ferry rope. You did that, you know.', 'I used to count the days since I drank. Now I mostly count who’s at the table.'],
      pray: 'For Dolsoe, and everyone who’s trying to stop drinking',
      hard: { missing: true, places: ['bush', 'home'], gone: 'Dolsoe hasn’t come to work.', hint: 'Somebody heard snoring. It could be the bushes by the road, or he may still be indoors.', found: [
        { say: 'Mmf. ... Oh no. Oh, no. What time is it? I only had the one. I had the one, and then I had the rest.', replies: [
          ['I’m glad I found you. You can’t work like this, so sleep it off, and then we’ll talk about the drinking.', 'You’re not shouting. ... All right. Sleep, then talk. The talk scares me more than the shouting would.'],
          ['Get up! You’re late and you smell awful!', 'I know. I know. Just ... leave me here a bit, would you?'],
          ['Don’t worry about it, it happens. Come and start work.', 'With these hands? I’d drop the whole basket. You don’t have to pretend, boss.']] },
        { say: 'Don’t look at me. I told everybody I’d stopped. I told the kid at the shop I’d stopped.', replies: [
          ['I’m not going to pretend it’s fine, and I’m not leaving you out here. Who can we ask to walk with you?', 'There’s an old fellow by the chapel who quit years ago. I never had the nerve. ... Would you come too?'],
          ['Then you shouldn’t have promised.', 'No. I shouldn’t promise anybody anything.'],
          ['We’ll just tell them you were sick.', 'Then it’d be your lie as well as mine. I don’t want you to have one.']] }] },
      idea: { effect: 'peace', name: 'The long supper table', say: 'You know how evenings nearly finish me off? I bet I’m not the only one. Let’s put a long table out back, and whoever dreads the evening just comes. No questions.' }
    },
    boksun: {
      kind: ['I didn’t check the lock last night. Not once. I only noticed this morning.', 'You knock, and then you wait. Nobody else ever waited.', 'I laughed so loud today that I scared the sparrows. They came back, though.', 'If I’d had a big sister or brother, I’d have wanted one who sits quietly, like you.'],
      pray: 'For Boksun, and everyone who was hurt by the people who should have kept them safe',
      hard: { missing: true, places: ['home'], gone: 'Boksun hasn’t come out today.', hint: 'Her door is shut. Knock gently.', found: [
        { say: '(through the door) A man laughed outside just like my father does. I know it wasn’t him. I can’t make my hand open the door.', replies: [
          ['You don’t have to open it. I’ll sit out here as long as you like.', '... Is that you sliding down the wall? You’ll ruin your coat. ... Stay a little.'],
          ['Come out, there’s nobody here.', 'I know there isn’t. That’s what I’m telling my hand.'],
          ['I’m coming in.', 'No! Please. Please don’t.']] },
        { say: '(through the door) You’ll be needing the ice. I’m sorry. I’m sorry. I’ll make up for it, I’ll work all night.', replies: [
          ['You don’t owe me for a bad day. The ice can wait. You can’t work all night, either.', 'It can just ... wait? Huh. Nobody’s cross? I’ll be out in a bit. A small bit.'],
          ['Good, we’re really behind.', 'I’m sorry. I’ll hurry. I’ll be quick this time.'],
          ['You have to learn to get over this.', 'I’m trying to. It doesn’t go when it’s told.']] }] },
      idea: { effect: 'guests', name: 'Lanterns along the road', say: 'I used to be scared of walking after dark. What if we hung lanterns all down the road? People who are out late would know there’s a safe door at the end.' }
    },
    mandeok: {
      kind: ['My wife would have liked you. She didn’t like just anybody.', 'You read slowly for me and never once sighed. I noticed.', 'I told the rooster he can sleep in. I’ve got people to get up for now.', 'I thought I’d come here to finish up. Turns out I’d come here to start.'],
      pray: 'For Mandeok, his wife, and everyone crushed by debt',
      hard: { steals: true, took: 'The coin box is light, and Mandeok can’t look at anybody.',
        caught: { say: 'It was me. The moneylender’s boy said they’d take my tools today. I had your box in my hands before I thought. I’m seventy years old, and I’m a thief.', replies: [
          ['Thank you for the truth. You can’t stay on after stealing. But make it right, and this door will be open.', 'That’s fair. It’s more than fair. I’ll make it right. You’ll see me again, on my own two feet.'],
          ['Get out! And don’t you ever come back!', 'No. ... No, I wouldn’t want me either.'],
          ['Let’s say no more about it.', 'You’re kind. But I’ll be lying awake with it. And his boy will be back next week, too.']] },
        signs: ['Mandeok was seen mending the widow’s roof, and he wouldn’t take a coin for it.', 'Mandeok went to the magistrate about the moneylender, and told the whole truth about the box too.', 'Mandeok has been selling thatch at the market, and putting half of it in a jar with your shop’s name on.'],
        back: 'Here’s what I took. Count it, please, I’d like you to. I told the magistrate, and I’ve told my wife too, at the grave. I’m not asking for the coin box. I’m asking if I can sweep.' },
      idea: { effect: 'patience', name: 'A thatched awning', say: 'Thirty years of roofs, and I’ve been watching our customers stand in the sun like laundry! Give me a week’s straw, and they’ll wait in the shade and thank you for it.' }
    },
    suni: {
      kind: ['I said “aigo” in front of everybody and nobody even looked up. It was the best day.', 'You always save me the seat. I’ve stopped checking if you will.', 'I unpacked the last shirt. The bundle’s a pillow now.', 'Somebody asked where I’m from, and I said “here.” I didn’t even think about it.'],
      pray: 'For Suni, and everyone who’s still looking for where they belong',
      hard: { missing: true, places: ['bush'], gone: 'Suni’s bundle is gone, and so is Suni.', hint: 'She can’t have got far. Look along the road and the river.', found: [
        { say: 'Oh! You weren’t meant to see me. I just thought ... if I leave now, then it’s me who did it, and not all of you.', replies: [
          ['I came because we’d miss you. If you want to go, I won’t stop you, but say goodbye to us properly first.', '... I don’t know how to say goodbye properly. I’ve never been anywhere that needed one. Can I just come back?'],
          ['Well, make up your mind. We have work to do.', 'See? That’s what it sounds like, right before.'],
          ['You can’t just leave! You owe us!', 'Then I’ll pay you back. I always pay before I go.']] },
        { say: 'They were all singing a song that I don’t know. That’s all it was. It’s so stupid. I was at the bridge before I noticed.', replies: [
          ['It isn’t stupid. Next time, tell me before the bridge. And I’d love it if you taught us one of yours.', 'One of MINE? There’s one with a goat in it. It’s got eleven verses, one for every village. ... All right. Before the bridge. Promise.'],
          ['It’s only a song. Learn it.', 'I did learn it. It was the last village’s song.'],
          ['You’re being too sensitive.', 'I know. That’s sort of why I pack.']] }] },
      idea: { effect: 'guests', name: 'A picture menu', say: 'In half my villages I couldn’t read the signs, so I just didn’t go in. Let’s paint pictures of every bowl! Then anybody can point, and nobody has to feel silly.' }
    },
    chilbok: {
      kind: ['I walked past the magistrate’s gate today. WALKED. I was whistling, too.', 'You said “the whole time,” and then you stayed the whole time.', 'I gave a fellow on the road one of my socks. I’ve got plenty of people now, I can spare a sock.', 'My sisters came to see where I live. I got to say “this is my family,” and point both ways.'],
      pray: 'For Chilbok, and everyone living in fear of the law',
      hard: { missing: true, places: ['bush'], gone: 'Chilbok ran off when he heard boots on the road.', hint: 'He’s hiding somewhere. Look for a bush that’s shaking.', found: [
        { say: 'Shh! Get down! ... Are they gone? They asked the fish seller something, and they looked over here. They LOOKED.', replies: [
          ['They’re gone, and I’m here. I won’t hide you from them, but I’ll never let you face them alone.', 'That’s ... not what people usually offer. Usually it’s one or the other. Give me a minute to get the leaves off.'],
          ['There’s nothing to be scared of, silly.', 'You’ve never had them kick your bundle into a ditch, then.'],
          ['Stay hidden, I’ll lie to them for you.', 'And then it’s two of us in the bush. No. No, I don’t want that for you.']] },
        { say: 'I left the work right in the middle, didn’t I? My legs just went. You must be sick of me and my legs.', replies: [
          ['I’m not sick of you. I do need you to call out when you run, so I know to come and find you.', 'Call out what? “I’m running”? ... Ha! All right. I can do that. I’ll yell “SOCKS!”'],
          ['Yes, honestly. It can’t happen again.', 'It will, though. I’d be lying if I told you it won’t.'],
          ['Forget the work, take the week off.', 'A week with nothing to do but listen for boots? Please, no.']] }] },
      idea: { effect: 'tips', name: 'A bowl on the wall', say: 'When I was hungry, I’d have given anything for one bowl nobody asked me about. So: customers can pay for an extra one, we hang up a token, and anyone who’s hungry takes a token. No questions!' }
    },
    okbun: {
      kind: ['You’ve never once come to see me with your hand out. I counted. I count everything.', 'I said no to three people this week, and yes to you. Look at that. I got to choose.', 'You washed my bowl along with yours. Do you know how long it’s been?', 'I ran an inn for twenty years, and never felt as at home in it as I do on your back step.'],
      pray: 'For Okbun, and everyone whose friends have used them',
      idea: { effect: 'tips', name: 'The regulars’ book', say: 'At my inn I kept a book. Not of money! Of people. Who likes extra beans, whose knee is bad. Folks are generous where they’re known. Give me a pencil and I’ll start tonight.' }
    },
    gapdol: {
      kind: ['You didn’t laugh at my joke. You asked if I was all right. Rude, honestly. Thank you.', 'I had coins in my pocket all day long, and I forgot about them. ME!', 'I named a bowl after you. It’s the one that doesn’t wobble.', 'You let me go, and you still said good morning when you saw me on the road. I’d never seen both before.'],
      pray: 'For Gapdol, and everyone who can’t stop gambling',
      hard: { steals: true, took: 'Coins are missing, and Gapdol is telling jokes much too loudly.',
        caught: { say: 'So a fellow walks into a shop, and takes the coins out of the box, and ... there’s no end to that one. It was me. I was going to win it back by noon. I really thought so.', replies: [
          ['Thank you for telling me. I can’t keep you on after this. But I’m not done with you. Get help, make it right, and come back.', '“Not done with you.” Huh. ... People are usually pretty done with me. All right. I’m going. I’ll be back with something better than a joke.'],
          ['You thief! I never want to see you again!', 'Yeah. There it is. That’s the one I know.'],
          ['It’s only a few coins. Forget it.', 'See, now I know that you’ll let me. I wish you hadn’t told me that.']] },
        signs: ['Gapdol walked right past the dice house, and sat down on the chapel steps until it closed.', 'Gapdol is chopping wood for the old priest, and he’s asked him to hold on to the pay.', 'Gapdol told the dice fellows he’s finished. He told them the third joke too, and even they laughed.'],
        back: 'It’s all here. I earned it slowly, which I don’t recommend, my back is killing me. I meet up with a few fellows who quit, every week. I don’t want to be near the coin box. Could somebody else count the money? ... Can I come home?' },
      idea: { effect: 'patience', name: 'Music at the counter', say: 'Waiting’s only waiting if nothing’s happening! At weddings the food was ALWAYS late, and nobody minded, because of me and the flute. Let me play for the queue.' }
    },
    kkeutsun: {
      kind: ['You said my name from all the way across the road. I heard it the whole day.', 'I sat up front at the feast. I didn’t wash one dish. It was very hard and very nice.', 'I think I’m getting louder! Is it bothering you? ... No? Good!', 'There’s a girl who sits by the river, and nobody looks at her. I looked. You showed me how.'],
      pray: 'For Kkeutsun, and everyone who feels invisible',
      idea: { effect: 'guests', name: 'Every customer’s name', say: 'I know all their names, you know. Every customer we’ve ever had. What if I stood at the front and said good morning to each one, by name? I think some of them have never had that.' }
    },
    samwol: {
      kind: ['I got hot in the hands today, so I put them in the dirt. It worked! Don’t tell anyone it was that easy.', 'You asked how many rows. Everybody else asked if I was over it.', 'I slept right through the rain. The whole night! I woke up cross that I’d missed it.', 'I planted something that takes three years to fruit. I just thought you ought to know.'],
      pray: 'For Samwol, and everyone who lost it all in a single night',
      hard: { missing: true, places: ['bush'], gone: 'There was shouting in the garden before breakfast, and now nobody can find Samwol.', hint: 'She’ll have gone somewhere to be ashamed by herself. Try the bushes by the river.', found: [
        { say: 'Don’t look at me. I threw a hoe. Not AT anybody. But I threw it, and a little girl in the queue flinched. I can’t go back in there.', replies: [
          ['You can’t throw things. And you can come back and say sorry. Both are true.', 'Both. ... I keep thinking it’s one or the other. I’ll say it to her first, before I lose my nerve.'],
          ['It’s fine, nobody minded.', 'I saw her face. Don’t tell me it’s fine.'],
          ['What is WRONG with you?', 'If I knew that, I’d dig it up.']] },
        { say: 'I left before I said it this time. That’s something, isn’t it? I just couldn’t work out how to come back in afterwards.', replies: [
          ['That’s a lot more than something. Coming back is easy: supper’s hot, and your seat’s empty.', 'No speech? No “we need to talk”? ... Is it the good soup? Move over, I’m coming.'],
          ['You still walked out on us.', 'I did. It was that or the hoe.'],
          ['Next time just stay calm.', 'Oh, calm! Why did I never think of calm!']] }] },
      idea: { effect: 'peace', name: 'The rows by the road', say: 'My mother never picked the edges of a field. She left them for whoever was passing, so they could take some with their heads up. Let’s leave ours. It does me good to grow something that isn’t for selling.' }
    }
  };
  Object.keys(more).forEach((who) => Object.assign(window.TOWN_HEARTS[who], more[who]));
})();

// Better ways of doing the everyday jobs, thought up by whoever does that job when they trust you deeply
window.TOWN_KNACKS = {
  garden: { name: 'Seeds soaked overnight', say: 'I’ve been down in this dirt every day, and I noticed something. The seeds that got rained on in the bag came up fattest. So let’s soak all of them first! We’d get more from every plot.' },
  icehouse: { name: 'Straw around the ice', say: 'The bottom blocks never melt, and I finally worked out why. It’s the straw. If we pack straw around all of them, I won’t lose half my time to drips.' },
  shaver: { name: 'A sharper angle', say: 'If you tip the blade just a hair, like this, it stops catching. I only found it because my wrist was sore. It goes much quicker!' },
  pot: { name: 'A lid on the pot', say: 'It’s so simple I’m embarrassed. Soak the beans while we sleep, and put a lid on. They’re soft in no time.' },
  mortar: { name: 'Two hands, one song', say: 'I’ve been pounding to a song, and the rice comes together faster when I keep the beat. Listen! It’s all in the resting.' },
  millstone: { name: 'Fresh grooves in the stone', say: 'The stone’s gone smooth. I ran my fingers over it and there’s nearly no groove left. Let me cut them again. I know just where it drags.' },
  shop: { name: 'Everything within reach', say: 'I walk round this table four hundred times a day. I moved the beans next to the ice for one morning, just to try it, and I was done before the queue was.' },
  counter: { name: 'A word for each person waiting', say: 'It’s not the waiting that folks mind, it’s being forgotten. If I tell each one “I see you, you’re next but two,” they’ll wait twice as long and smile about it.' }
};

// Where the evening jar went, told the next morning
window.TOWN_JAR = [
  'The jar bought medicine for the widow’s boy. Nobody’s said who it came from.',
  'The jar is empty this morning. Somebody down by the bridge has a new pair of shoes.',
  'The old priest took the jar round last night. Three families had hot soup.',
  'The jar paid for a stranger’s bed at the inn. It rained all night, too.',
  'Whoever took from the jar left a pressed flower in it.'
];

// Everyday talks, one a day, that carry on from the last one. These are the main way that trust grows once the first few
// facts (`chats`) are shared. Each is [what they say, [your reply, their answer], [another reply, their answer]]. Neither
// reply is wrong, but the FIRST one draws them out more (the game mixes the order). `after` joins what you know about them.
window.TOWN_STORIES = {
  dolsoe: { after: 'Dolsoe carved a little boat with a real mast. It sits in the shop window.', talks: [
    ['I found a nice bit of driftwood this morning. I’ve been carrying it about like a baby.', ['What do you think it wants to be?', 'Funny you’d ask it like that. A boat, I’d say. It’s got the belly for it.'], ['Is it for the fire?', 'The FIRE? Don’t listen, wood.']],
    ['I’ve started on the boat. I cut the front too short, so now it looks surprised.', ['Show me! I like it surprised.', 'You do? ... I was going to start over. I think I’ll leave it.'], ['You can always sand it down.', 'I could. I’ll have a think.']],
    ['That song I hum? You sang it back to me from across the shop yesterday. You had the middle wrong.', ['Then teach me the middle.', 'It goes down there, not up. Like the river does at the second bend. That’s it! That’s it exactly.'], ['It’s a catchy one.', 'It is. It’s been stuck in me for thirty years.']],
    ['My hands were shaking too much to carve today. So I just held it for a bit.', ['Holding it counts. Sit here and hold it with me around.', 'Yeah. All right. ... They’re a bit better already. Don’t make a fuss about it.'], ['There’s always tomorrow.', 'That’s what I told the boat.']],
    ['It needs a mast. I tried a chopstick. It looks like a boat somebody ate noodles with.', ['What did the masts look like on the ferry?', 'We never had one! We had a pole and my big shoulders. ... Huh. So I can make up any mast I please.'], ['I’ll look out for a good stick.', 'A straight one, mind. And not from the soup.']],
    ['It floats! I tried it in the wash tub. I shouted so loud that I woke somebody’s baby.', ['I wish I’d been there. Will you float it again for me?', 'Now? Right now? Get the tub!'], ['Well done, Dolsoe.', 'It is well done, isn’t it? I haven’t said that about something of mine for a while.']],
    ['It’s finished. I thought I’d want to sell it. I don’t. Would it look daft in the shop window?', ['It belongs there. It’s part of the place, like you are.', '... I’ll just go and dust the window, then. There’s something in the air in here.'], ['Not daft at all.', 'Front and centre, or off to the side? No. Front and centre.']]
  ] },
  boksun: { after: 'A family of sparrows lives over Boksun’s door. She named them all after soups.', talks: [
    ['There’s one sparrow who always waits until the others have gone. I save her the biggest crumb.', ['What do you like about that one?', 'She’s scared, and she comes anyway. Every single day.'], ['Lucky bird.', 'She doesn’t know she’s lucky yet. I’m working on it.']],
    ['I’ve named the careful sparrow. She’s Miyeok, like the seaweed soup. It’s what you have on your birthday.', ['Why a birthday soup?', 'I thought she might not have had one before. So now every day’s a bit like it.'], ['Hello, Miyeok!', 'Shh, softer than that. ... There, she didn’t even hop.']],
    ['Miyeok brought a friend. He’s very loud and he sits on my head. I’m calling him Kimchi Stew.', ['You let him sit on your head?', 'I didn’t LET him. But I wasn’t frightened either. Isn’t that strange? Something jumped at me and I laughed.'], ['It suits him.', 'He’s spicy and he gets everywhere.']],
    ['They’re carrying straw to the beam over my door. I’ve been going in and out sideways so I don’t bother them.', ['They must think it’s a safe door.', 'My door? ... They could have picked any door in the whole town.'], ['Do you need the ladder moved?', 'Yes, please. Slowly. Kimchi Stew has opinions.']],
    ['There are four eggs. I only looked once. I counted fast.', ['How did it feel, seeing them?', 'Like holding my breath, but the good kind. I didn’t know that there was a good kind.'], ['Four! That’s a full house.', 'I’ve got the names picked already. All soups.']],
    ['It was windy last night. I sat under the nest with my arms up for a good hour. My arms are useless today.', ['You kept watch over them. Who kept watch over you?', 'Oh. ... Well, there was a light on in the shop. I could see it from there. I think that was you.'], ['I’ll carry the heavy things today.', 'Thank you. I’m not even going to argue.']],
    ['They flew! All four of them! Radish Soup fell in the flowers first, and then he flew.', ['Are you sad to see them go?', 'I thought I would be. But they’ve come back for supper. You can go, and still come back. I never knew it could work like that.'], ['You did a good job with them.', 'I only gave them crumbs and kept quiet. ... Maybe that’s most of it.']]
  ] },
  mandeok: { after: 'Mandeok and the rooster made peace. They watch the sun come up together.', talks: [
    ['I beat the rooster again today. I was up, washed and dressed before he’d opened one eye.', ['What do you do with all that quiet?', 'I sweep. I look at the roofs. I say good morning to my wife. Then I go and gloat at the rooster.'], ['Don’t you ever sleep in?', 'I did once, in the year of the big snow. I didn’t care for it.']],
    ['The rooster crowed at midnight. MIDNIGHT. He’s cheating.', ['Is he winning, then?', 'He is not! I got up and swept at midnight, just to show him. I’m quite tired, as it happens.'], ['Maybe he had a bad dream.', 'Hm. I hadn’t thought about it from his side.']],
    ['See that roof by the bend? That’s one of mine. Twenty-two years, and not one drip.', ['How do you make one last that long?', 'You lay every bundle as if you’ll be the one sleeping under it. That’s the whole trick. Nobody ever asks me the trick.'], ['It’s a handsome roof.', 'It is. She’s a handsome old roof.']],
    ['A young fellow asked me to show him how to tie straw. He holds it like a wet cat.', ['Do you like teaching him?', 'I do, you know. My hands are slow now, but slow’s just right for showing somebody.'], ['He’ll get better at it.', 'He can’t get worse!']],
    ['The rooster’s limping. I only noticed because he was late. I’ve put some straw down for him. Don’t read anything into it.', ['You’re fond of him.', 'I am NOT. ... He’s an old fellow who still gets up every day. I’ve got some respect for that. That’s all it is.'], ['That was good of you.', 'It was only straw. I happen to be very good with straw.']],
    ['That lad finished his first bundle. It was crooked. I told him my first one was worse, and that’s the truth.', ['Who told you that, when you were starting?', 'My father-in-law. He’d hold it up to the light and say, “Well, the birds will like it.” I’d forgotten that! I’d clean forgotten.'], ['He’s lucky to have you.', 'Hm! Well. Somebody has to know it when I’m gone.']],
    ['I sat out with the rooster this morning. He didn’t crow, and I didn’t gloat. We just watched it get light.', ['Can I come and sit with you both tomorrow?', 'You’d have to be up early. ... I’ll knock for you. I’ll bring the warm rice water. Three of us! What a crowd.'], ['That sounds peaceful.', 'It was. Don’t tell anyone, I’ve a feud to keep up.']]
  ] },
  suni: { after: 'Suni can read now, and she’s halfway through writing a book about eleven villages.', talks: [
    ['I read a whole sign today! It said “no fishing.” I was so happy that I nearly went fishing.', ['Read me something else! What about that one?', '“Rosy ... Bing ... soo.” Oh, that’s US! We’re written down!'], ['That’s a big step.', 'It was two words. But they were two whole words!']],
    ['Some letters look like little people. This one’s got a hat. This one’s sitting down because her feet hurt.', ['Which one looks like you?', 'This one, with her arms out. She’s either waving or falling over. I’m usually both.'], ['That’s a good way to remember them.', 'It’s the only way I remember anyone.']],
    ['I tried to write my name. It came out as “Sunny.” I’m not sure I mind.', ['Can I see it? I’d like to keep it.', 'Keep it? It’s got a smudge. ... Nobody’s ever kept something I wrote. I mean, I never wrote anything. But still!'], ['It’s close enough!', 'It is! And it’s cheerful.']],
    ['I got stuck on a long word for the whole of lunch. I threw the page in the river, and then I had to go and get it.', ['Show me the word. We’ll break it into bits.', 'It’s “neigh ... bour ... hood.” All that fuss, and I’ve been living in one the entire time!'], ['Everyone gets stuck sometimes.', 'Do they? Even the ones with the big books? Good.']],
    ['Did you know you can write down how people talk? I wrote “aigo” just the way the grandmothers say it in my fourth village.', ['What else did they say in the fourth village?', '“Eat first, cry after.” I haven’t thought of that in years. I’m going to write that one down too.'], ['I like how that sounds.', 'It has to be loud. I wrote it extra big.']],
    ['I’ve got nine pages now. It’s one for each village, and I’m up to number nine. I didn’t mean to. It just kept on coming.', ['What’s the ninth one like?', 'I was sad there. But there was a well with a frog in it, and I’d forgotten the frog! He got a whole page.'], ['Nine pages! That’s nearly a book.', 'Don’t say “book,” I’ll get nervous. It’s a pile.']],
    ['I’ve finished all eleven. And now there’s one page left over, and I don’t know what to put on it.', ['What about this village?', '... I didn’t count this one. I only count the ones I’ve left. ... Oh. OH. I’m going to need a lot more paper.'], ['Draw the frog again.', 'Yes! He’s earned it.']]
  ] },
  chilbok: { after: 'A big grey dog followed Chilbok home and never left. The dog is called Ten.', talks: [
    ['A dog followed me today. I wasn’t even whistling. A big grey one, with one ear up.', ['What did you do?', 'I said “I haven’t got anything, friend.” And he sat down anyway. I know that feeling, so I sat down too.'], ['Watch out, he may bite.', 'He might. He looks like he’s thinking about it.']],
    ['The dog’s back. He won’t come close. He just stays where he can see all the ways out.', ['You know what that’s like.', '... Yeah. I told him where the ways out are. It’s only polite.'], ['Try giving him some rice.', 'I did! He waited until I looked away. Fair enough.']],
    ['He took a sock. One of the nine! I chased him right round the mill, and I was laughing so hard I had to stop.', ['When did you last laugh like that?', 'When my sisters were small, I think. They used to steal my socks too. ... It’s a good sort of being robbed.'], ['Did you get it back?', 'No. So it’s eight now. He seems very happy with it.']],
    ['He let me touch the ear today. The down one. It’s softer than it looks.', ['How did you get him to trust you?', 'I didn’t do anything. I just kept on being in the same place. That’s hard for me, you know. Staying in the same place.'], ['He’s lucky he found you.', 'I think he’s got it backwards, but I won’t tell him.']],
    ['There were boots on the road this morning. I was about to run. And the dog just leaned on my leg. The whole dog.', ['And you stayed.', 'I couldn’t move! He weighs as much as a rice sack! ... But yes. I stayed. We both did.'], ['Good dog.', 'The best dog. A very heavy dog.']],
    ['He needs a name. I can’t go on calling him “friend.” Well, I can. But everyone’s my friend, and then they all turn round.', ['What matters most to you about him?', 'He showed up when I had nine socks and nobody. So he’s ... he’s number ten. Ten! That’s his name!'], ['How about Rice Sack?', 'Ha! He’d never forgive me. He’d still sit on me, though.']],
    ['Ten slept across my door last night. I slept until the sun was up. I didn’t even know I could do that.', ['You both found a place to stop.', 'Yeah. ... He brought the sock back, too. It’s got more hole than sock. I’m keeping it forever.'], ['You must feel rested.', 'I feel about nine years younger!']]
  ] },
  okbun: { after: 'Okbun shared her inn’s broth recipe. The secret is that you make too much of it.', talks: [
    ['You’re eating standing up. At my inn, nobody was allowed to eat standing up.', ['Then sit with me. What did you serve there?', 'Broth, mostly. People walked for two days for my broth. ... I haven’t made it since. Eat your rice.'], ['I’m in a bit of a hurry.', 'So is everybody. Sit down for four bites. I’ll count them.']],
    ['Somebody was asking about my broth. I told them I’ve forgotten how. That was a fib.', ['What would it take for you to make it again?', 'A pot. A good fire. And people I’d like to feed. ... I’ve got two of those. No, wait. Three.'], ['Keep your secrets!', 'I shall. But I felt funny about the fib.']],
    ['I bought the bones. I’m not saying I’m making it. I’m only saying that I own some bones.', ['I’ll peel the radish. Just in case.', 'Just in case! ... Thinner than that. No, thinner. Did nobody ever teach you? Come here.'], ['They’re very nice bones.', 'They are. I made the butcher show me every one he had.']],
    ['It was wrong. I made it last night and it was wrong. I poured it out for the dogs. They seemed pleased.', ['What was missing?', 'I kept tasting it and tasting it, on my own in the kitchen. ... Do you know, I’ve never once made it alone before.'], ['It takes practice to get it back.', 'Twenty years I made that! Yes, all right. Practice.']],
    ['There. Try that. Don’t be polite. I can smell polite.', ['It’s wonderful. It tastes like somebody was expecting me.', '... That’s it. That’s what it’s supposed to taste like. Give me the ladle, I need to look at something over there.'], ['A bit more salt?', 'Ha! Honest. Good. You’re right, too.']],
    ['Everybody had two bowls. One fellow had four. I counted. And do you know, nobody owes me anything for it.', ['How does it feel, giving it when you want to?', 'Light! It’s the same broth, and it’s got no hook in it. I used to give it so that they’d stay. This time I just gave it.'], ['There were no leftovers!', 'Not one drop. I scraped the pot myself.']],
    ['I’ve written it down for you. The broth. Mind the last line, that’s the important one.', ['“Make too much.” Is that the secret?', 'That’s the secret. If you make just enough, you spend the whole evening counting. And I ought to know.'], ['I’ll keep it safe.', 'Don’t keep it safe. Keep it by the stove, and get soup on it.']]
  ] },
  gapdol: { after: 'Gapdol finally has a fourth joke. It’s the best one, and it’s true.', talks: [
    ['I’m working on a fourth joke. Three’s not enough for a whole career. So: a duck walks into a bingsoo shop ...', ['And then what?', 'I don’t know! That’s as far as the duck’s got! Nobody’s ever asked before. They usually groan at “duck.”'], ['Oh no.', 'See, that’s a groan! We’re halfway there!']],
    ['The duck orders a red bean bingsoo. The shopkeeper says, “That’ll be two coins.” The duck says ... I’ve got nothing.', ['What would YOU say, if you were the duck?', '“Can I pay you tomorrow?” ... Ha. Huh. That’s not the duck. That’s just me with feathers on.'], ['“Put it on my bill”?', '... That is the oldest joke in the world, and I’m furious that I didn’t get there first.']],
    ['I tried the duck on the queue. One old fellow laughed so hard that he sat down. The rest looked at the sky.', ['How was it, making him laugh?', 'It was better than winning. And I got to keep it! I’ve still got it, look, it’s right here. Winning never stayed until morning.'], ['One’s a start.', 'One’s a START! That’s going on my sign.']],
    ['Little Turtle’s got another chip in it. I ought to throw it out. I washed it twice instead.', ['Why do you like that one best?', 'It’s been dropped more than all the others, and it still holds soup. You’ve got to admire that in a bowl.'], ['It’s only a bowl.', 'Shh! It can HEAR you.']],
    ['A kid asked if I’m always this funny. I said yes. And then I went home, and I was very quiet, for a long time.', ['You can be quiet here, too.', '... Really? I thought I’d be a bit of a waste of space, quiet. ... This is nice. You don’t need me to do the duck?'], ['You ARE funny, though.', 'Thank you! It’s hard work. Nobody tells you it’s hard work.']],
    ['I’ve been thinking the duck isn’t broke. He’s just scared to come in. So he does the funny walk first, to see if they’ll laugh.', ['And do they let him in?', 'They’d have let him in without the walk. That’s the ... that’s what gets me. The whole time, he could have just come in.'], ['This joke got sad.', 'All the good ones do, in the middle.']],
    ['Got it. The duck says, “I haven’t got any money.” And the shopkeeper says, “I know. I asked if you wanted beans on it.”', ['Gapdol. That’s not a joke. That’s us.', 'I know it is. It still gets a laugh, though! It’s just that I’m the one laughing. And crying a bit. It’s a very advanced joke.'], ['Ha! That’s your best one!', 'It IS! Number four! Ladies and gentlemen, number four!']]
  ] },
  kkeutsun: { after: 'Kkeutsun draws everybody who comes by. There’s one of herself on the wall now, too.', talks: [
    ['I draw people sometimes, on the backs of old orders. It’s only so that I remember the faces.', ['Could I see one?', 'You want to? ... This is the lady with the blue comb. She always counts her change twice, and then she says sorry.'], ['That’s a clever idea.', 'It’s just the backs. The fronts are important, so I don’t touch those.']],
    ['I drew the old fellow who sleeps in his chair. He woke up and saw it. I nearly ran away.', ['What did he say?', '“Is that how kind I look?” And I said yes, because it is. He’s got it folded up in his hat now.'], ['I bet he liked it.', 'I think he did. He gave me half a pear.']],
    ['Somebody asked who did the drawings. I said I didn’t know.', ['Did you want to say it was you?', '... Yes. It was right in my mouth. It’s only one word. It’s funny how heavy “me” is.'], ['You could sign them.', 'Oh! I could do a very small K. In the corner. Under the leaf.']],
    ['There’s a K on all of them now. Someone thought it was a bug.', ['Make the next K bigger. I’d like to see it.', 'Bigger. ... There. Oh, that’s enormous. It’s the size of a bean! Everyone’s going to see it!'], ['A very artistic bug.', 'That’s what I told them! I mean, I thought it. Quite loudly.']],
    ['I’ve got sixty-one people now. I laid them all out on the floor. It’s like a feast, only quiet.', ['Who’s missing from the feast?', 'I looked, and I don’t think anyone’s ... oh. Do you mean me? I don’t know what I look like from the outside.'], ['Sixty-one! That’s the whole town.', 'Nearly. There’s a man with a cart who won’t hold still.']],
    ['I tried to draw myself. I left the face blank. I did the apron very nicely, though.', ['Can I tell you what I see, while you draw?', '... My eyebrows go up when I listen? Do they? ... And I look like somebody who’s about to say something good. ... Say that again, slower.'], ['It’s a very good apron.', 'It’s got all three of the stains.']],
    ['It’s done. It’s me. I thought it might go up on the wall with the others. Not in the middle.', ['How about right next to the door, where people come in?', 'So I’d be the first one they see? ... The FIRST one! ... All right. All right! Quick, before I change my mind!'], ['Anywhere you like.', 'Next to the lady with the blue comb, then. She’d make room for me.']]
  ] },
  samwol: { after: 'Samwol’s scarecrow is called the Magistrate. The birds aren’t scared of him, and neither is she.', talks: [
    ['That scarecrow’s a disgrace. He’s leaning. He looks like he’s had bad news.', ['Shall we fix him up together?', 'Hm. You hold him and I’ll hit him. With the MALLET. On the POST. What did you think I meant?'], ['He’s doing his best.', 'So was the last one, and look where that got my barley.']],
    ['I gave the scarecrow a hat, a tall one. Now he looks as if he’s about to raise my taxes. I’m calling him the Magistrate.', ['What would you like to say to him?', 'Oh, plenty. I’ve been saying it all morning. He’s the first one who’s never once interrupted me.'], ['It’s a very fine hat.', 'It’s far too good for him.']],
    ['The birds are sitting on the Magistrate. Six of them. In a ROW.', ['Are you angry about it?', 'I went out there to be angry. I had my hands all hot for it. And then one of them did its business down his collar, and I had to go and sit down, I was laughing so much.'], ['Maybe he needs a scarier face.', 'I’ll lend him one of mine.']],
    ['I found a persimmon seedling by the wall. I nearly pulled it up. It’s the wrong place, and it’s the wrong year for it.', ['But you didn’t pull it up.', 'No. Well. It came up through brick. I’m not going to be the one who tells it “no.”'], ['Could you move it somewhere better?', 'I could. In spring. You don’t move a thing when it’s only just got hold.']],
    ['I was short with that seedling this morning. I went back to say sorry. To a TWIG. What’s happened to me?', ['You came back. That’s the hard part of a sorry.', 'It is, too! Shouting’s easy. It’s walking back over there that’s uphill. ... Good practice, a twig.'], ['Did it forgive you?', 'It put out a leaf. I’m taking that as a yes.']],
    ['It rained in the night. I heard it, and lay there waiting to be frightened. And I thought, “Good, that’ll save me watering.”', ['That’s a farmer’s thought.', '... It is, isn’t it? That’s what I used to think, before. I wondered where she’d got to, that woman.'], ['It’s good for the beans.', 'It’s VERY good for the beans.']],
    ['That persimmon won’t fruit for seven years. I worked it out. I’d be a fool to look after a thing for seven years.', ['I’d like to be here for the first one.', 'You’ll have to share it. There’ll only be the one, that first year, and the Magistrate’s birds will want half. ... Seven years. Hm! I’d better sharpen that hoe.'], ['Seven years isn’t so long.', 'Not if the soup’s good.']]
  ] }
};
// Once a story is told, there's still time to sit together. {name} is the helper.
window.TOWN_QUIET = [
  'You and {name} shell beans on the back step. Neither of you says much, and it’s nice.',
  '{name} makes room on the bench, and you watch the river go by.',
  'You ask {name} how things are, and you get the real answer, not the quick one.',
  '{name} tells you a story you’ve heard before. It’s a bit longer this time, and better.',
  'You and {name} share the end of the rice cakes, and argue over who gets the last one. You both lose, and it’s cut in half.',
  '{name} walks the long way round the garden with you, for no reason at all.',
  'You tell {name} about your own day for once. {name} listens to every bit of it.',
  'You and {name} fold the clean cloths. By the end you’re laughing about nothing.'
];

// The regular customers, and what they call out while they wait
window.TOWN_FACES = [
  { id: 'junho', name: 'Junho', lines: ['Is it ready yet?!', 'Gimme gimme gimme!', 'Extra everything, please!'] },
  { id: 'jang', name: 'Jang', lines: ['Make it quick.', 'Hmph. The usual.', '...Please.'] },
  { id: 'auntie', name: 'A neighbour', lines: ['One for the road, please!'] },
  { id: 'grandpa', name: 'A neighbour', lines: ['Something nice and cold, please.'] },
  { id: 'kid', name: 'A neighbour', lines: ['Yay, bingsoo!'] }
];
