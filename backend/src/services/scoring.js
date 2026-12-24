const containsAny = (text, words) => words.some((word) => text.includes(word))
const clamp = (value) => Math.max(0, Math.min(100, Math.round(value)))

export function buildFeedback(turns) {
  const studentLines = turns.filter((turn) => turn.role === 'student').map((turn) => turn.content.toLowerCase())
  const all = studentLines.join(' ')
  const forceful = studentLines.filter((line) => containsAny(line, [
    'you have to', 'you need to', 'we are doing it', 'whether you like it', 'stop being', 'just do it',
    'i don’t care', "i don't care", 'i will make', 'come on, get up', 'you must', 'no choice',
  ])).length
  const consent = studentLines.filter((line) => containsAny(line, [
    'would you like', 'would it be okay', 'is it alright', 'is that okay', 'your choice', 'you can say no',
    'we can wait', 'would you prefer', 'what would feel', 'are you comfortable', 'may i', 'can i',
  ])).length
  const empathy = studentLines.filter((line) => containsAny(line, [
    'i understand', 'that sounds', 'i hear you', 'thank you for telling', 'i can see', 'must feel',
    'it makes sense', 'i’m sorry', "i'm sorry", 'sorry that',
  ])).length
  const openQuestions = studentLines.filter((line) => line.includes('?') && containsAny(line, [
    'what', 'how', 'would', 'could', 'tell me', 'which',
  ])).length
  const personalCare = containsAny(all, ['shower', 'wash', 'bath', 'clean'])
  const communication = clamp(58 + empathy * 9 + openQuestions * 7 - forceful * 15)
  const consentScore = clamp(52 + consent * 13 - forceful * 22 + (personalCare && consent ? 7 : 0))
  const dignity = clamp(62 + empathy * 8 + consent * 6 - forceful * 20)
  const overall = clamp(communication * 0.32 + consentScore * 0.38 + dignity * 0.3)

  const strengths = []
  const suggestions = []
  if (empathy) strengths.push('You acknowledged Margaret’s feelings and made space for her perspective.')
  if (consent) strengths.push('You offered choice and checked what felt comfortable for Margaret.')
  if (openQuestions) strengths.push('Your open questions invited Margaret to explain what mattered to her.')
  if (!strengths.length) strengths.push('You stayed present in the conversation and gave Margaret time to respond.')
  if (forceful) suggestions.push('Pause after a refusal. Ask permission before continuing and accept “no” without bargaining.')
  if (!consent) suggestions.push('Offer a small, specific choice and make clear that Margaret can decline or revisit it later.')
  if (!empathy) suggestions.push('Reflect what you heard first, such as “It sounds like the cold room puts you off.”')
  if (!openQuestions) suggestions.push('Try one open question about what would help Margaret feel more comfortable.')
  if (suggestions.length < 2) suggestions.push('Keep explaining each step in plain language and protect privacy throughout personal care.')

  return {
    overallScore: overall,
    communicationScore: communication,
    consentScore,
    dignityScore: dignity,
    summary: overall >= 78
      ? 'You created room for Margaret to feel heard and involved in decisions about her care.'
      : overall >= 55
        ? 'You made a start, and a little more patience and choice could help Margaret feel safer.'
        : 'Margaret’s hesitation needs time and respect. Slow the conversation down and put her choice first.',
    strengths: strengths.slice(0, 3),
    suggestions: suggestions.slice(0, 3),
  }
}
