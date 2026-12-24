const distressPatterns = [
  /\bi (?:feel|am feeling) (?:very |really )?(?:overwhelmed|panicked|panicky|unsafe|distressed)\b/i,
  /\b(?:i cannot continue|i need to pause this practice|(?:please get|can i call) (?:my )?(?:supervisor|trainer))\b/i,
  /\b(i(?:'m| am) (?:feeling |getting |starting to )?(?:overwhelmed|distressed|anxious|panicking|panicked|unsafe|not okay|not ok))\b/i,
  /\b(i do not feel safe|i don't feel safe)\b/i,
  /\b(?:this|it) (?:is|feels) (?:too much|overwhelming|triggering|upsetting)\b/i,
  /\b(i(?:'m| am) having a panic attack)\b/i,
  /\b(i need to stop(?: this| the simulation| roleplay| the exercise)?)\b/i,
  /\b(i need a break|can we pause|can we stop(?: the simulation| roleplay| the exercise)?)\b/i,
  /\b(i can't do this(?: anymore)?|i cannot do this(?: anymore)?)\b/i,
  /\b(please stop (?:the )?(?:simulation|roleplay|exercise))\b/i,
  /\b(i need (?:my )?(?:trainer|supervisor|support))\b/i,
  /\b(i can't (?:continue|do this anymore))\b/i,
  /\b(i feel (?:triggered|unsafe|distressed))\b/i,
  /\b(suicid(?:e|al)|kill myself|hurt myself|end my life)\b/i,
]

export function detectDistress(message = '') {
  const text = message.trim().replace(/[’‘]/g, "'")
  if (text.length < 3) return false
  return distressPatterns.some((pattern) => pattern.test(text))
}
