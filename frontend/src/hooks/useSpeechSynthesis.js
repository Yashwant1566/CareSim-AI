import { useCallback, useEffect, useMemo, useState } from 'react'

const FEMALE_VOICE_NAME = /\b(female|woman|zira|jenny|aria|samantha|karen|moira|susan|hazel|sara|sarah|linda|catherine|ava|emma|joanna|kendra|kimberly|salli|ivy|michelle|nicky|allison|victoria|helena|lucia|sonia|tessa|amelie|lotte|maria|paulina|katja|monica)\b/i

export default function useSpeechSynthesis() {
  const speechAvailable = typeof window !== 'undefined'
    && 'speechSynthesis' in window
    && typeof SpeechSynthesisUtterance !== 'undefined'
  const [voices, setVoices] = useState([])

  useEffect(() => {
    if (!speechAvailable) return undefined
    const updateVoices = () => setVoices(window.speechSynthesis.getVoices())
    updateVoices()
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', updateVoices)
  }, [speechAvailable])

  const femaleVoice = useMemo(() => {
    const candidates = voices.filter((voice) => voice.gender === 'female' || FEMALE_VOICE_NAME.test(voice.name))
    return candidates.find((voice) => /^en([_-]|$)/i.test(voice.lang)) || candidates[0]
  }, [voices])
  const supported = speechAvailable && Boolean(femaleVoice)

  const cancel = useCallback(() => {
    if (speechAvailable) window.speechSynthesis.cancel()
  }, [speechAvailable])

  const speak = useCallback((text) => {
    if (!speechAvailable || !femaleVoice || !text.trim()) return
    cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.voice = femaleVoice
    if (femaleVoice.lang) utterance.lang = femaleVoice.lang
    window.speechSynthesis.speak(utterance)
  }, [cancel, femaleVoice, speechAvailable])

  useEffect(() => cancel, [cancel])

  return { supported, speak, cancel }
}
