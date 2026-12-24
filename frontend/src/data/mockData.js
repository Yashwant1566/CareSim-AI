export const responseChoices = [
  [
    { title: 'Reflect the feeling', text: 'It sounds like you’re carrying more than people can see.', strategy: 'supportive', tags: ['empathy', 'reflection'], explanation: 'You named a possible feeling gently and left room for Asha to correct or expand it.', score: { empathy: 4, reflection: 3, listening: 2, questions: 0 } },
    { title: 'Stay curious', text: 'What part of this has been hardest to hold on your own?', strategy: 'curious', tags: ['open questions', 'listening'], explanation: 'The open question invites Asha to decide which part of her experience matters most.', score: { empathy: 2, reflection: 1, listening: 3, questions: 4 } },
    { title: 'Move to a fix', text: 'You should make a list and stop worrying about things you can’t change.', strategy: 'rushed', tags: ['advice'], explanation: 'Advice came before you understood what the pressure means to Asha. It can make her feel hurried.', score: { empathy: -2, reflection: -2, listening: -2, questions: -1 } },
  ],
  [
    { title: 'Reflect her words', text: '“Keeping up” sounds like it takes a lot of energy.', strategy: 'supportive', tags: ['reflection', 'empathy'], explanation: 'You stayed close to Asha’s own words and reflected their emotional weight.', score: { empathy: 3, reflection: 4, listening: 3, questions: 0 } },
    { title: 'Open a door', text: 'When do you notice that pressure most during your week?', strategy: 'curious', tags: ['open questions'], explanation: 'A specific, open question helps Asha explore the experience without narrowing it for her.', score: { empathy: 2, reflection: 1, listening: 3, questions: 4 } },
    { title: 'Compare her path', text: 'Everyone feels behind sometimes. You’ll get used to it.', strategy: 'judgemental', tags: ['minimising'], explanation: 'Comparing experiences may sound reassuring, but it can minimise what Asha just shared.', score: { empathy: -2, reflection: -2, listening: -3, questions: -1 } },
  ],
  [
    { title: 'Check your understanding', text: 'It seems like the expectations are making it hard to hear your own wants.', strategy: 'supportive', tags: ['reflection', 'empathy'], explanation: 'You offered a tentative reflection and focused on Asha’s experience rather than deciding for her.', score: { empathy: 3, reflection: 4, listening: 2, questions: 0 } },
    { title: 'Invite her view', text: 'If the expectations got quieter for a moment, what might you notice you want?', strategy: 'curious', tags: ['open questions', 'listening'], explanation: 'The question makes space for Asha’s own preferences and signals that there is no single right answer.', score: { empathy: 2, reflection: 2, listening: 3, questions: 4 } },
    { title: 'Choose for her', text: 'You need to tell your family what you’re doing and stick to it.', strategy: 'rushed', tags: ['advice'], explanation: 'A directive skips over Asha’s uncertainty and takes control of a decision that belongs to her.', score: { empathy: -2, reflection: -1, listening: -2, questions: -2 } },
  ],
  [
    { title: 'Name what changed', text: 'There’s a little more space in your voice as you say that.', strategy: 'supportive', tags: ['reflection', 'active listening'], explanation: 'You noticed a small shift and reflected it without claiming to know what it means.', score: { empathy: 3, reflection: 3, listening: 4, questions: 0 } },
    { title: 'Explore the shift', text: 'What feels different as you say that out loud?', strategy: 'curious', tags: ['open questions'], explanation: 'You helped Asha stay with her own observation and find her own meaning in it.', score: { empathy: 2, reflection: 2, listening: 3, questions: 4 } },
    { title: 'Praise and move on', text: 'Good, that’s progress. Let’s talk about your next steps.', strategy: 'rushed', tags: ['evaluation', 'advice'], explanation: 'Praising and moving on can close a useful moment before Asha has had time to explore it.', score: { empathy: -1, reflection: -2, listening: -2, questions: -1 } },
  ],
  [
    { title: 'Leave the door open', text: 'We can keep noticing this together, at your pace.', strategy: 'supportive', tags: ['empathy', 'collaboration'], explanation: 'You offered continuity without turning a first conversation into a promise or a plan.', score: { empathy: 4, reflection: 2, listening: 2, questions: 0 } },
    { title: 'Return choice to her', text: 'Where would you like us to begin next time?', strategy: 'curious', tags: ['open questions', 'agency'], explanation: 'You gave Asha agency in shaping a next conversation and kept the invitation open.', score: { empathy: 2, reflection: 1, listening: 2, questions: 4 } },
    { title: 'Set her a task', text: 'Before next time, write down three things you need to change.', strategy: 'rushed', tags: ['prescription'], explanation: 'A task may feel like another expectation. A collaborative invitation would fit better here.', score: { empathy: -2, reflection: -1, listening: -2, questions: -2 } },
  ],
]

const aShaTurns = [
  { clientLine: 'I keep telling people I’m fine. I just don’t know what I want anymore.', replies: ['I suppose I’ve been trying to keep up with everyone else. It’s tiring saying I’m fine all the time.', 'Maybe the pressure to seem okay. I’m not sure how to explain it yet.', 'I guess. I can try a list, but I don’t know if it will make me stop feeling behind.'], expertNote: 'Asha starts with a broad statement. A gentle reflection or an open question can help her make it more specific.' },
  { clientLine: 'My friends seem to know what they’re doing. I’m always working out what I missed.', replies: ['Yes, “keeping up” is exactly it. I even compare how much work everyone says they’ve done.', 'Mostly when people talk about their plans. I don’t want to sound ungrateful, but I feel late somehow.', 'I know everyone feels that way, but it still feels like I’m the only one who hasn’t figured it out.'], expertNote: 'Follow Asha’s language and pace. Avoid reassurance that compares her to other people.' },
  { clientLine: 'At home they ask when I’ll choose a proper path. I care about them, but I feel pulled in two directions.', replies: ['That’s close. I want to care about their hopes without losing track of mine.', 'Probably their expectations, and then the worry that I’ll disappoint them if I’m unsure.', 'I’ve already tried to be clear. It isn’t that easy to just tell them and stick to it.'], expertNote: 'Keep the focus on Asha’s experience. Don’t turn her uncertainty into a problem to solve for her.' },
  { clientLine: 'I think I’d like to give myself a little room before deciding. That sounds strange to say.', replies: ['It does feel different. I usually rush to make an answer so people stop asking.', 'Maybe because I don’t have to make it sound certain right now. I can just say I’m still thinking.', 'I suppose it is progress. I’m not sure I’m ready to plan what happens next, though.'], expertNote: 'Notice changes in tone or meaning without grading them. Let Asha describe what the moment means.' },
  { clientLine: 'I’m glad I said some of that out loud. I don’t have an answer, but I feel less tangled.', replies: ['I like the idea of taking my time with this. I’d be okay coming back to it.', 'Maybe next time I could talk more about what I actually enjoy, separate from what people expect.', 'Three things to change is a lot. I think I’d rather not make another list today.'], expertNote: 'A first session can end with connection and a shared invitation, without forcing a plan.' },
]

const theoTurns = [
  { clientLine: 'I’m not sure why they asked me to come. I’m doing okay, I think.', replies: ['I keep saying I’m okay before I’ve even checked in with myself.', 'Maybe I could say what “okay” means to me. I’ve not really thought about it.', 'I’m not sure a list would help. I don’t know what I’m meant to put on it.'], expertNote: 'Meet Theo’s uncertainty with curiosity. Avoid deciding whether he is doing well.' },
  { clientLine: 'Everyone else here seems to have found their people already.', replies: ['I’m tired of acting like it doesn’t matter when I feel left out.', 'Mostly in the common room. I don’t know when to join in.', 'I know people say it takes time, but that doesn’t make it easier right now.'], expertNote: 'Reflect the impact of comparison rather than using it to reassure Theo.' },
  { clientLine: 'I moved away for the first time. I miss familiar things more than I expected.', replies: ['I think I miss knowing where I fit without having to think about it.', 'Maybe the small routines. What do you think could feel familiar here?', 'I’ll just have to get over it and make new routines, I suppose.'], expertNote: 'Let Theo name what feels familiar and what he misses before suggesting action.' },
  { clientLine: 'I could try staying a little longer after class instead of heading straight back.', replies: ['That feels like a small step I chose, not something I have to prove.', 'I wonder what might make that feel manageable for me.', 'I should probably just join a club and be done with it.'], expertNote: 'Support a self-chosen experiment without turning it into a demand.' },
  { clientLine: 'It helps to talk about missing home without feeling silly about it.', replies: ['I’d like to notice what helps me feel settled, at my own pace.', 'Next time, could we talk about the routines I miss?', 'I don’t want homework about it. I’d rather see how the week goes.'], expertNote: 'Close by checking what Theo would like to carry forward.' },
]

const minaTurns = [
  { clientLine: 'I practised what to say, and now I can’t remember any of it.', replies: ['I’m worried I won’t be taken seriously if I don’t say it perfectly.', 'Maybe I can start with the part I keep rehearsing.', 'I should have written it all out. I’m making this harder than it needs to be.'], expertNote: 'Welcome Mina as she is. A polished explanation is not a requirement for the conversation.' },
  { clientLine: 'When I go quiet, people usually try to finish my sentence for me.', replies: ['I notice I’m bracing for someone to jump in, even here.', 'What would it be like if I had a little more time?', 'I need to learn to be quicker, then people wouldn’t fill in the gaps.'], expertNote: 'A pause can be supportive. Give Mina time before asking another question.' },
  { clientLine: 'I’m returning to study after a long break. I keep wondering if I belong there.', replies: ['I care about this, and I’m afraid that means it will matter more if I struggle.', 'What does belonging at school mean to me, not just to everyone else?', 'I need to stop overthinking and act confident.'], expertNote: 'Explore Mina’s personal meaning of belonging instead of prescribing confidence.' },
  { clientLine: 'I can hear myself saying “I’m allowed to take up space.” I don’t usually say that.', replies: ['That sounds like a new sentence for me. I want to let it land.', 'What do I notice in myself when I hear those words?', 'Great, let’s make a list of ways to prove it.'], expertNote: 'Stay with the meaning of Mina’s words before moving toward goals.' },
  { clientLine: 'I think I want to come back and talk more. I don’t need to have it all ready.', replies: ['I don’t have to prepare a perfect version of myself for next time.', 'Could we begin next time with what it is like to return?', 'I’ll make sure I have better answers next time.'], expertNote: 'Reinforce that Mina can arrive without a prepared performance.' },
]

export const clients = [
  {
    id: 'margaret', name: 'Margaret Ellis', age: 82, pronouns: 'she / her', concern: 'Mild memory loss and wanting to keep control of her bathing routine.', difficulty: 'Consent & choice', level: '01', color: 'plum', portrait: 'margaret', openingLine: 'The bathroom feels so cold today. I don\'t think I want a shower just yet.',
  },
  {
    id: 'asha', name: 'Asha Patel', age: 22, pronouns: 'she / her', concern: 'Belonging, expectations, and finding her own direction.', difficulty: 'Gentle start', level: '02', color: 'sage', openingLine: '“I keep telling people I’m fine. I just don’t know what I want anymore.”', portrait: 'asha', turns: aShaTurns,
  },
  {
    id: 'theo', name: 'Theo Kim', age: 19, pronouns: 'he / him', concern: 'Settling into a new place and feeling at home.', difficulty: 'Building trust', level: '03', color: 'amber', openingLine: '“I’m not sure why they asked me to come. I’m doing okay, I think.”', portrait: 'theo', turns: theoTurns,
  },
]

export const skillLabels = [
  { key: 'empathy', label: 'Empathy', seed: 31, note: 'Noticing the feeling in the room' },
  { key: 'questions', label: 'Open questions', seed: 26, note: 'Inviting a story to unfold' },
  { key: 'reflection', label: 'Reflection', seed: 34, note: 'Offering back what you hear' },
  { key: 'listening', label: 'Active listening', seed: 29, note: 'Making space to stay with it' },
]

export const strategyNames = { supportive: 'Supportive', curious: 'Curious', rushed: 'Rushed', judgemental: 'Judgemental' }
