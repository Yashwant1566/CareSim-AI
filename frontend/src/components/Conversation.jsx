import { useEffect, useRef } from 'react'
import { ArrowUp, Check, CircleHelp, Mic, MicOff, Volume2, VolumeX } from 'lucide-react'
import Avatar from './Avatar.jsx'
import useSpeechSynthesis from '../hooks/useSpeechSynthesis.js'

function timeLabel(value) {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(new Date(value))
}

export default function Conversation({
  session, onSend, sending, input, setInput, listening, onToggleMic, micSupported, micError,
  speakReplies, setSpeakReplies, onEnd,
}) {
  const listRef = useRef(null)
  const textareaRef = useRef(null)
  const lastTurnCountRef = useRef((session.turns || []).length)
  const turns = session.turns || []
  const { supported: speechSupported, speak, cancel } = useSpeechSynthesis()

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [turns.length, sending])

  useEffect(() => {
    const newTurns = turns.slice(lastTurnCountRef.current)
    lastTurnCountRef.current = turns.length
    const reply = [...newTurns].reverse().find((turn) => turn.role === 'margaret')
    if (speakReplies && reply) speak(reply.content)
  }, [turns, speakReplies, speak])

  useEffect(() => {
    if (!speakReplies) cancel()
  }, [speakReplies, cancel])

  const submit = (event) => {
    event?.preventDefault()
    if (input.trim() && !sending) onSend(input.trim())
  }

  return (
    <section className="conversation-panel" aria-label="Conversation with Margaret">
      <div className="conversation-topbar">
        <div className="conversation-person">
          <div className="avatar-wrap"><Avatar size="sm" /><span className="avatar-live" /></div>
          <div><strong>Margaret</strong><span><i className="tiny-live" /> Here with you</span></div>
        </div>
        <div className="conversation-actions">
          <button className={`icon-button voice-toggle ${speakReplies ? 'toggle-on' : ''}`} onClick={() => { if (speakReplies) cancel(); setSpeakReplies((value) => !value) }} aria-label={speakReplies ? 'Turn off spoken replies' : 'Turn on spoken replies'} aria-pressed={speakReplies} disabled={!speechSupported} title={speechSupported ? (speakReplies ? 'Female spoken replies on' : 'Turn on female spoken replies') : 'No identifiable female voice is available in this browser'}>
            {speakReplies ? <Volume2 size={17} /> : <VolumeX size={17} />}
          </button>
          <span className="session-live-label"><i /> LIVE</span>
          <button className="end-session-button" onClick={onEnd}><Check size={15} /> End session</button>
        </div>
      </div>

      <div className="conversation-context">
        <span className="context-spark">✳</span>
        <span><strong>{session.scenarioTitle}</strong><small>Take a breath. There’s no rush to find the perfect words.</small></span>
        <span className="context-count">{turns.filter((turn) => turn.role === 'student').length} exchanges</span>
      </div>

      <div className="message-list" ref={listRef}>
        <div className="date-divider"><span>Today</span></div>
        {turns.map((turn, index) => (
          <div key={`${turn.createdAt}-${index}`} className={`message-row ${turn.role === 'student' ? 'from-student' : turn.role === 'system' ? 'from-system' : 'from-margaret'}`}>
            {turn.role === 'margaret' && <Avatar size="xs" />}
            {turn.role === 'system' ? (
              <div className="system-message"><CircleHelp size={16} /><span>{turn.content}</span></div>
            ) : (
              <div className="message-content-wrap">
                <div className="message-meta"><strong>{turn.role === 'student' ? 'You' : 'Margaret'}</strong><span>{timeLabel(turn.createdAt)}</span></div>
                <div className="message-bubble">{turn.content}</div>
              </div>
            )}
          </div>
        ))}
        {sending && <div className="message-row from-margaret typing-row"><Avatar size="xs" /><div className="typing-bubble"><i /><i /><i /><span>Margaret is thinking</span></div></div>}
      </div>

      <div className="composer-wrap">
        {micError && <div className="inline-error" role="alert">{micError}</div>}
        <form className={`composer ${listening ? 'composer-listening' : ''}`} onSubmit={submit}>
          <button type="button" className={`mic-button ${listening ? 'mic-active' : ''}`} onClick={onToggleMic} disabled={!micSupported || sending} title={micSupported ? (listening ? 'Stop listening' : 'Speak your reply') : 'Speech recognition is not supported in this browser'} aria-label={listening ? 'Stop listening' : 'Speak your reply'}>
            {listening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) submit(event) }}
            placeholder={listening ? 'I’m listening…' : 'Say something to Margaret…'}
            rows={1}
            maxLength={2000}
            aria-label="Your message to Margaret"
            disabled={sending}
          />
          <button type="submit" className="send-button" disabled={!input.trim() || sending} aria-label="Send message"><ArrowUp size={18} /></button>
        </form>
        <div className="composer-foot"><span>{listening ? <><span className="recording-pulse" /> Listening · select the mic to finish</> : 'Use your voice or type a response'}</span><span>↵ to send <b>·</b> shift + ↵ for a new line</span></div>
      </div>
    </section>
  )
}
