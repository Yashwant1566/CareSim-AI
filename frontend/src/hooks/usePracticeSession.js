import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'
import { isStudentDistressed, scriptedResponse } from '../data/conversationEngine.js'
import { skillLabels } from '../data/mockData.js'

function scriptedSkills(responses) {
  const scores = Object.fromEntries(skillLabels.map(skill => [skill.key, skill.seed]))
  for (const response of responses) {
    for (const [key, amount] of Object.entries(response.score)) {
      scores[key] = Math.max(8, Math.min(94, scores[key] + amount))
    }
  }
  return scores
}

export default function usePracticeSession({ client, priorResponses, replaySessionId, onFinish, cancel, playReply }) {
  const live = client.id === 'margaret'
  const [responses, setResponses] = useState(priorResponses)
  const [pending, setPending] = useState('')
  const [error, setError] = useState('')
  const [distressed, setDistressed] = useState(false)
  const sessionId = useRef(null)
  const busy = useRef(false)
  const mounted = useRef(false)
  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  async function getSessionId() {
    if (!sessionId.current) {
      const { session } = await api.createSession('morning-routine', replaySessionId, priorResponses.length)
      sessionId.current = session.id
    }
    return sessionId.current
  }

  async function send(studentText) {
    if (!studentText || busy.current || distressed) return false
    const turnIndex = responses.length
    cancel()
    setError('')
    const stop = isStudentDistressed(studentText.replace(/[’‘]/g, "'"))
    if (stop) setDistressed(true)
    busy.current = true
    setPending('reply')
    try {
      let exchange
      if (live) {
        const id = await getSessionId()
        const data = await api.sendTurn(id, studentText, turnIndex)
        if (!mounted.current) return false
        if (stop || data.stopped) {
          setDistressed(true)
          return true
        }
        const answer = data.margaretTurn
        if (!data.aiEnabled || !answer?.coaching || !answer.content) {
          throw new Error('Live conversation is unavailable. Check the practice server and try again.')
        }
        exchange = { turnIndex, studentText, prompt: data.session.turns.at(-3).content,
          reply: answer.content, ...answer.coaching }
      } else {
        if (stop) return true
        exchange = scriptedResponse(client, studentText, turnIndex)
      }
      setResponses(previous => [...previous, exchange])
      try {
        playReply(exchange.reply)
      } catch {
        setError('The reply is in the transcript. Voice playback is unavailable.')
      }
      return true
    } catch (err) {
      if (mounted.current) setError(err.message)
      return false
    } finally {
      busy.current = false
      if (mounted.current) setPending('')
    }
  }

  async function finish(notes) {
    if (busy.current || distressed || !responses.length) return
    cancel()
    busy.current = true
    setPending('review')
    setError('')
    try {
      const feedback = live ? (await api.endSession(await getSessionId(),notes)).feedback : null
      const skills = live ? feedback.skills : scriptedSkills(responses)
      if (!live) sessionId.current = (await api.saveGuided({clientId:client.id,responses,notes,skills})).id
      if (mounted.current) onFinish({ client, responses, notes, sessionId: sessionId.current, feedback, skills })
    } catch (err) {
      if (mounted.current) setError(err.message)
    } finally {
      busy.current = false
      if (mounted.current) setPending('')
    }
  }

  return { live, responses, pending, error, distressed, send, finish }
}
