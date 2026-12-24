import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const FEMALE_VOICE_NAME = /\b(female|woman|zira|jenny|aria|samantha|karen|moira|susan|hazel|sara|sarah|linda|catherine|ava|emma|joanna|kendra|kimberly|salli|ivy|michelle|nicky|allison|victoria|helena|lucia|sonia|tessa|amelie|lotte|maria|paulina|katja|monica)\b/i

export default function useSpeechSynthesis() {
  const [speaking, setSpeaking] = useState(false)
  const [voiceError, setVoiceError] = useState('')
  const beat = useRef(0)
  const active = useRef(null)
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

  const preferredVoice = useMemo(() => {
    const english = voices.filter(voice => /^en([_-]|$)/i.test(voice.lang))
    return english.find(voice => voice.gender === 'female' || FEMALE_VOICE_NAME.test(voice.name)) || english[0]
  }, [voices])
  const supported = speechAvailable

  const cancel = useCallback(() => {
    active.current = null
    beat.current = 0
    setSpeaking(false)
    if (speechAvailable) window.speechSynthesis.cancel()
  }, [speechAvailable])

  const speak = useCallback((text) => {
    if (!speechAvailable || !text.trim()) return
    cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    if (preferredVoice) utterance.voice = preferredVoice
    utterance.lang = preferredVoice?.lang || 'en-GB'
    active.current = utterance
    setVoiceError('')
    utterance.rate = .92
    utterance.onstart = () => {
      if (active.current !== utterance) return
      setSpeaking(true)
      beat.current = performance.now()
    }
    utterance.onboundary = () => {
      if (active.current === utterance) beat.current = performance.now()
    }
    utterance.onend = utterance.onerror = event => {
      if (active.current !== utterance) return
      if (event.type === 'error') setVoiceError('Voice playback failed. You can read the words on screen.')
      setSpeaking(false)
      active.current = null
      beat.current = 0
    }
    window.speechSynthesis.speak(utterance)
  }, [cancel, preferredVoice, speechAvailable])

  useEffect(() => cancel, [cancel])

  return { supported, speak, cancel, speaking, beat, voiceError }
}
