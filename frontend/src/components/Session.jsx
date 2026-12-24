import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CirclePause, Headphones, MessageCircle, NotebookPen, Volume2, VolumeX } from 'lucide-react'
import { motion } from 'framer-motion'
import CaseNotebook from './CaseNotebook.jsx'
import ClientPortrait from './ClientPortrait.jsx'
import RapportThread from './RapportThread.jsx'
import MotionToggle from './MotionToggle.jsx'
import useSpeechSynthesis from '../hooks/useSpeechSynthesis.js'
import { responseChoices, skillLabels, strategyNames } from '../data/mockData.js'

function WeaveMark({ paused, reducedMotion }) {
  return <svg className={`completion-weave ${(paused || reducedMotion) ? 'weave-static' : ''}`} viewBox="0 0 190 90" aria-hidden="true">
    <path className="weave-line weave-a" d="M4 12C47 72 72 72 95 12s48-60 91 0M4 30c43 60 68 60 91 0s48-60 91 0M4 48c43 60 68 60 91 0s48-60 91 0M4 66c43 60 68 60 91 0s48-60 91 0" />
    <path className="weave-line weave-b" d="M4 12c43-60 68-60 91 0s48 60 91 0M4 30c43-60 68-60 91 0s48 60 91 0M4 48c43-60 68-60 91 0s48 60 91 0M4 66c43-60 68-60 91 0s48 60 91 0" />
  </svg>
}

function SupervisorHint({ onClose, turn }) {
  return <div className="supervisor-hint" role="dialog" aria-label="Supervisor hint">
    <button className="hint-close" aria-label="Close supervisor hint" onClick={onClose}>×</button>
    <span className="hint-icon"><Headphones size={17} /></span>
    <div><span className="hint-kicker">A SUPERVISOR MIGHT ASK</span><p>What did you hear in {turn ? 'that last sentence' : 'Asha’s opening'} before deciding how to respond?</p><small>You can take a moment. There is no single right answer.</small></div>
  </div>
}

function ChoiceCard({ choice, index, onChoose, paused, selected }) {
  const letter = ['A', 'B', 'C'][index]
  return <motion.button className={`choice-card choice-${choice.strategy} ${selected ? 'choice-selected' : ''}`} onClick={onChoose} disabled={paused} whileHover={paused ? undefined : { x: 3 }} whileTap={paused ? undefined : { scale: .987 }} transition={{ duration: .13 }}>
    <span className="choice-key">{letter}</span><span className="choice-copy"><strong>{choice.title}</strong><span>{choice.text}</span></span><ArrowRight className="choice-arrow" size={16} />
  </motion.button>
}

function TurnTranscript({ client, responses, currentIndex, onNextTurn, paused }) {
  return <div className="transcript-list">
    {responses.map((item, index) => {
      const turn = client.turns[index]
      const choice = responseChoices[index][item.choiceIndex]
      return <article className="transcript-turn" key={`${index}-${item.choiceIndex}`}>
        <div className="transcript-client"><span className="transcript-avatar"><ClientPortrait client={client} size="mini" /></span><div><span className="transcript-speaker">{client.name.split(' ')[0]}</span><p>{turn.clientLine}</p></div></div>
        <div className="transcript-student"><span className="student-initial">S</span><div><span className="transcript-speaker">You <i>· {strategyNames[choice.strategy]}</i></span><p>{choice.text}</p></div><span className={`turn-outcome ${choice.strategy === 'supportive' ? 'outcome-open' : choice.strategy === 'curious' ? 'outcome-curious' : 'outcome-strained'}`}><span aria-hidden="true">{choice.strategy === 'supportive' ? '↗' : choice.strategy === 'curious' ? '↔' : '↘'}</span><span>{choice.strategy === 'supportive' ? 'Open' : choice.strategy === 'curious' ? 'Exploring' : 'Strained'}</span></span></div>
        <div className="transcript-client transcript-response"><span className="transcript-avatar"><ClientPortrait client={client} size="mini" /></span><div><span className="transcript-speaker">{client.name.split(' ')[0]}</span><p>{turn.replies[item.choiceIndex]}</p></div></div>
      </article>
    })}
    {currentIndex < client.turns.length && <article className="active-moment" id={`session-turn-${currentIndex}`}>
      <div className="active-moment-heading"><span className="active-turn-number">{String(currentIndex + 1).padStart(2, '0')}</span><span>YOUR RESPONSE</span><i /></div>
      <div className="current-client-line"><span className="client-quote-mark">“</span><p>{client.turns[currentIndex].clientLine}</p></div>
      <div className="choices-heading"><span>CHOOSE A RESPONSE</span><span>There’s no perfect answer</span></div>
      <div className="choice-list">{responseChoices[currentIndex].map((choice, index) => <ChoiceCard key={`${currentIndex}-${index}`} choice={choice} index={index} paused={paused} onChoose={() => onNextTurn(index)} />)}</div>
    </article>}
  </div>
}

export default function Session({ client, onLeave, onFinish, paused, reducedMotion, priorResponses = [], initialNotes = '', onTogglePaused }) {
  const [responses, setResponses] = useState(priorResponses)
  const [notes, setNotes] = useState(initialNotes)
  const [hintOpen, setHintOpen] = useState(false)
  const [mobilePanel, setMobilePanel] = useState('conversation')
  const [speakReplies, setSpeakReplies] = useState(false)
  const { supported: speechSupported, speak, cancel } = useSpeechSynthesis()
  const currentIndex = responses.length
  const complete = currentIndex >= client.turns.length
  const rapport = useMemo(() => responses.map(({ choiceIndex }, index) => ({ strategy: responseChoices[index][choiceIndex].strategy })), [responses])
  const skills = useMemo(() => {
    const value = Object.fromEntries(skillLabels.map((item) => [item.key, item.seed]))
    responses.forEach(({ choiceIndex }, index) => {
      for (const [key, amount] of Object.entries(responseChoices[index][choiceIndex].score)) value[key] = Math.max(8, Math.min(94, value[key] + amount))
    })
    return value
  }, [responses])

  const choose = (choiceIndex) => {
    if (paused || complete) return
    if (speakReplies) speak(client.turns[currentIndex].replies[choiceIndex])
    setResponses((prior) => [...prior, { choiceIndex }])
  }

  const toggleSpeakReplies = () => {
    if (speakReplies) cancel()
    setSpeakReplies((value) => !value)
  }

  return <motion.main className="session-page page-enter" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .26 }}>
    <header className="session-header"><button className="session-back" onClick={onLeave}><ArrowLeft size={15} /><span>Waiting room</span></button><div className="session-header-case"><span>THE PRACTICE ROOM</span><i>·</i><strong>{client.name}</strong></div><div className="session-header-right"><MotionToggle paused={paused} onClick={onTogglePaused} compact /><span className="fiction-tag"><i /> FICTIONAL CASE</span><span className="session-turn-count">{String(Math.min(currentIndex + 1, 5)).padStart(2, '0')} <i>/</i> 05</span></div></header>
    <div className="session-heading"><div><span className="eyebrow">SESSION · {client.difficulty.toUpperCase()}</span><h1>Stay with the story.</h1></div><p>Notice what is said.<br />Notice what you feel.</p></div>
    <nav className="session-mobile-tabs" aria-label="Session panels"><button className={mobilePanel === 'conversation' ? 'tab-selected' : ''} onClick={() => setMobilePanel('conversation')}><MessageCircle size={14} />Conversation</button><button className={mobilePanel === 'thread' ? 'tab-selected' : ''} onClick={() => setMobilePanel('thread')}>Rapport thread</button><button className={mobilePanel === 'notebook' ? 'tab-selected' : ''} onClick={() => setMobilePanel('notebook')}><NotebookPen size={14} />Notebook</button></nav>
    <div className="session-workspace">
      <aside className={`session-thread-rail mobile-${mobilePanel}`}><RapportThread entries={rapport} paused={paused} label compact /><span className="thread-rail-note">The thread can<br />change direction.</span></aside>
      <section className={`conversation-room mobile-${mobilePanel}`} aria-label={`Counselling practice conversation with ${client.name}`}>
        <div className="conversation-room-heading"><div className="room-client-id"><ClientPortrait client={client} size="small" /><div><strong>{client.name}</strong><span>Fictional client <i>·</i> {client.age}</span></div></div><div className="conversation-room-tools"><button type="button" className={`reply-speech-toggle ${speakReplies ? 'reply-speech-on' : ''}`} onClick={toggleSpeakReplies} disabled={!speechSupported} aria-pressed={speakReplies} title={speechSupported ? (speakReplies ? 'Female spoken replies on' : 'Turn on female spoken replies') : 'No identifiable female voice is available in this browser'}>{speakReplies ? <Volume2 size={14} /> : <VolumeX size={14} />}<span>Speak replies</span></button><span className="still-room-label"><span />PRESENT MOMENT</span></div></div>
        <div className="conversation-scroller">
          <TurnTranscript client={client} responses={responses} currentIndex={currentIndex} onNextTurn={choose} paused={paused} />
          {complete && <div className="session-complete-card"><div className="complete-art"><WeaveMark paused={paused} reducedMotion={reducedMotion} /></div><span className="eyebrow">FIVE MOMENTS, ONE CONVERSATION</span><h2>You stayed with the story.</h2><p>There’s no perfect ending. There is something to notice about how you listened.</p><button className="review-next-button" onClick={() => onFinish({ client, responses, skills, notes })}>Continue to review <ArrowRight size={16} /></button></div>}
        </div>
        <div className="conversation-room-footer"><span><span className="footer-small-mark">✳</span> This is practice. You can pause at any time.</span><button onClick={() => setHintOpen((value) => !value)} aria-expanded={hintOpen}><CirclePause size={15} />Pause and ask supervisor</button></div>
        {hintOpen && <SupervisorHint onClose={() => setHintOpen(false)} turn={client.turns[Math.max(0, currentIndex - 1)]} />}
      </section>
      <CaseNotebook client={client} turnIndex={currentIndex} note={notes} setNote={setNotes} onPause={() => setHintOpen(true)} className={mobilePanel === 'notebook' ? 'mobile-notebook' : ''} />
    </div>
    <footer className="session-page-footer"><span>TRAINING TOOL · NOT THERAPY OR A CLINICAL ASSESSMENT</span><span>Take your time <i>·</i> There is no score to earn</span></footer>
  </motion.main>
}
