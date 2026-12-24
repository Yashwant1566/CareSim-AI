const forcefulWords = /\b(?:you have to|you must|no choice|do it now|come on|just do it|stop fussing|stop complaining|i(?:'| a)m making you|we(?:'| a)re doing it|you need to|it's time for you to|hurry up)\b/i
const judgementalWords = /\b(?:not a big deal|nothing to worry about|don't be silly|everyone does it|you're fine|you are fine|stop being difficult)\b/i
const questionWords = /\b(?:what|why|how|when|where|would you|could we|can i|do you want|would it help|tell me)\b/i

const scoreByStrategy = {
  supportive: { empathy: 4, reflection: 3, listening: 4, questions: 1 },
  curious: { empathy: 2, reflection: 2, listening: 3, questions: 4 },
  rushed: { empathy: -3, reflection: -2, listening: -3, questions: -1 },
  judgemental: { empathy: -3, reflection: -2, listening: -3, questions: -1 },
}

export function classifyStudentMessage(text) {
  if (forcefulWords.test(text)) return 'rushed'
  if (judgementalWords.test(text)) return 'judgemental'
  if (text.includes('?') || questionWords.test(text)) return 'curious'
  return 'supportive'
}

export function isStudentDistressed(text) {
  return /\b(?:i(?:'| a)m|i feel|i am feeling)\s+(?:overwhelmed|panicked|distressed|unsafe)|\b(?:i need|can i call|please get)\s+(?:my )?(?:trainer|supervisor)|\b(?:i can't|i cannot) continue|\bi need to pause this practice\b/i.test(text)
}

// Asha and Theo are local exercises. Margaret's conversation runs on the API.
export function scriptedResponse(client, text, turnIndex) {
  const turn = client.turns[turnIndex]
  const strategy = classifyStudentMessage(text)
  const strained = strategy === 'rushed' || strategy === 'judgemental'
  return {
    turnIndex, studentText: text, prompt: turn.clientLine, strategy,
    reply: turn.replies[strained ? 2 : strategy === 'curious' ? 1 : 0],
    explanation: turn.expertNote, score: scoreByStrategy[strategy],
  }
}
