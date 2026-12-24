import { useCallback, useEffect, useRef, useState } from 'react'

const SpeechRecognitionApi = typeof window !== 'undefined'
  ? window.SpeechRecognition || window.webkitSpeechRecognition
  : undefined

export default function useSpeechRecognition(onFinal) {
  const recognitionRef = useRef(null)
  const onFinalRef = useRef(onFinal)
  const finalTextRef = useRef('')
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [error, setError] = useState('')
  const supported = Boolean(SpeechRecognitionApi)

  useEffect(() => { onFinalRef.current = onFinal }, [onFinal])
  useEffect(() => () => recognitionRef.current?.abort(), [])

  const start = useCallback(() => {
    if (!SpeechRecognitionApi || listening) return
    setError('')
    finalTextRef.current = ''
    const recognition = new SpeechRecognitionApi()
    recognitionRef.current = recognition
    recognition.lang = navigator.language || 'en-US'
    recognition.continuous = false
    recognition.interimResults = true
    recognition.maxAlternatives = 1
    recognition.onstart = () => setListening(true)
    recognition.onresult = (event) => {
      const finalParts = []
      const interimParts = []
      for (let index = 0; index < event.results.length; index += 1) {
        const result = event.results[index]
        const text = result[0]?.transcript || ''
        if (result.isFinal) finalParts.push(text)
        else interimParts.push(text)
      }
      finalTextRef.current = finalParts.join(' ').trim()
      setInterim(interimParts.join(' ').trim())
    }
    recognition.onerror = (event) => {
      const messages = {
        'not-allowed': 'Microphone access is blocked. Allow it in your browser settings, or type your reply instead.',
        'service-not-allowed': 'Speech recognition is unavailable here. You can type your reply instead.',
        'audio-capture': 'No microphone was found. Connect one or type your reply instead.',
        'no-speech': 'I did not catch that. Try again or type your reply.',
      }
      if (event.error !== 'aborted') setError(messages[event.error] || 'Speech recognition paused. You can try again or type your reply.')
      setListening(false)
    }
    recognition.onend = () => {
      setListening(false)
      const finalText = finalTextRef.current.trim()
      setInterim('')
      finalTextRef.current = ''
      if (finalText) onFinalRef.current?.(finalText)
    }
    try {
      recognition.start()
    } catch {
      setListening(false)
      setError('The microphone is already in use. Try again in a moment.')
    }
  }, [listening])

  const stop = useCallback(() => recognitionRef.current?.stop(), [])
  return { supported, listening, interim, error, start, stop }
}
