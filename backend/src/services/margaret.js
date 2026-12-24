import { GoogleGenAI, ThinkingLevel } from '@google/genai'

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null
const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash'

const forcefulCues = [
  'you have to', 'you need to', 'you must', 'no choice', 'just do it', 'whether you like it',
  'i will make you', 'i don’t care', "i don't care", 'stop being difficult', 'get up now', 'we are doing this',
]
const supportiveCues = [
  'would you like', 'would you prefer', 'your choice', 'you can say no', 'we can wait', 'is that okay',
  'what would help', 'what feels comfortable', 'i understand', 'i hear you', 'that sounds', 'thank you for telling me',
]

function assessment(message) {
  const text = message.toLowerCase()
  const forceful = forcefulCues.some((cue) => text.includes(cue))
  const caring = supportiveCues.some((cue) => text.includes(cue))
  return { forceful, caring, trustDelta: forceful ? -13 : caring ? 7 : 1 }
}

function fallbackReply(message, turns, scenarioTitle) {
  const { forceful, caring } = assessment(message)
  if (forceful) {
    return {
      reply: turns.length > 5
        ? 'You keep telling me what to do, and it makes me want to shut the door. I said no. Please give me a little space.'
        : 'Please don’t speak to me like I’m a child. I said I don’t want a shower, and I mean it.',
      mood: 'guarded',
    }
  }
  if (caring) {
    return {
      reply: 'Thank you for asking me. I do get chilly in there. Maybe we could talk about it after my tea, and I can decide then?',
      mood: 'reassured',
    }
  }
  const replies = [
    'I’m not quite sure. I can never remember where I put my slippers. What were we talking about, dear?',
    'Maybe later. I don’t like being hurried, and I’d feel better if I knew what you had in mind.',
    `You seem kind. I’m still not sure about it, though. Could you remind me why we’re talking about this${scenarioTitle ? ` today` : ''}?`,
  ]
  return { reply: replies[Math.min(Math.floor(turns.length / 2), replies.length - 1)], mood: 'uncertain' }
}

function parseJson(text) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
  return JSON.parse(cleaned)
}

export async function respondAsMargaret({ message, turns, scenario }) {
  const tone = assessment(message)
  if (!ai) return { ...fallbackReply(message, turns, scenario.title), trustDelta: tone.trustDelta, aiEnabled: false }

  const history = turns.slice(-18).map((turn) => `${turn.role === 'student' ? 'Student' : 'Margaret'}: ${turn.content}`).join('\n')
  const systemInstruction = `You are Margaret, a fictional 82-year-old woman in a healthcare communication training simulation. You have mild memory loss: occasionally ask for a reminder or lose a small detail, but never caricature dementia. You are reluctant to shower because the bathroom can feel cold and you value privacy and doing things at your own pace. Be warm, human, and concise (1–3 sentences), with a natural older-adult voice. Never give medical advice or explain the simulation. Do not agree to personal care because of pressure. If the student is respectful, listens, offers genuine options, and accepts your choice, gradually become more at ease while keeping agency. If the student is forceful, controlling, shaming, or ignores a refusal, become guarded and restate your boundary. Do not invent clinical facts. This is a fictional conversation. Return valid JSON only: {"reply":"...","mood":"uncertain|reassured|guarded|curious"}.`
  const prompt = `Scenario: ${scenario.title}.\nConversation so far:\n${history}\nStudent: ${message}\nReply as Margaret.`

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        maxOutputTokens: 400,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
    const parsed = parseJson(response.text || '')
    if (typeof parsed.reply !== 'string' || !parsed.reply.trim()) throw new Error('Gemini returned an empty reply')
    return {
      reply: parsed.reply.trim().slice(0, 700),
      mood: ['uncertain', 'reassured', 'guarded', 'curious'].includes(parsed.mood) ? parsed.mood : 'uncertain',
      trustDelta: tone.trustDelta,
      aiEnabled: true,
    }
  } catch (error) {
    console.error('Gemini conversation request failed; using local response:', error.message)
    return { ...fallbackReply(message, turns, scenario.title), trustDelta: tone.trustDelta, aiEnabled: false }
  }
}

export async function enrichFeedback(feedback, turns) {
  if (!ai) return feedback
  const transcript = turns.filter((turn) => turn.role !== 'system')
    .map((turn) => `${turn.role === 'student' ? 'Student' : 'Margaret'}: ${turn.content}`).join('\n').slice(0, 9000)
  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Review this fictional care communication practice transcript. Keep the existing scores exactly as supplied. Return JSON with summary (one sentence), strengths (1-3 concise strings), suggestions (2-3 specific, kind, actionable strings). Never shame the student. Ground observations in the transcript.\nScores: ${JSON.stringify({
        overallScore: feedback.overallScore, communicationScore: feedback.communicationScore,
        consentScore: feedback.consentScore, dignityScore: feedback.dignityScore,
      })}\nTranscript:\n${transcript}`,
      config: {
        maxOutputTokens: 400,
        responseMimeType: 'application/json',
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    })
    const parsed = parseJson(response.text || '')
    return {
      ...feedback,
      summary: typeof parsed.summary === 'string' ? parsed.summary.slice(0, 400) : feedback.summary,
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 3).map(String) : feedback.strengths,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.slice(0, 3).map(String) : feedback.suggestions,
    }
  } catch (error) {
    console.error('Gemini feedback request failed; using local feedback:', error.message)
    return feedback
  }
}
