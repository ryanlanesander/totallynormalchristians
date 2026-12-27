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
  }
};
