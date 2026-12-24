import { useState } from 'react'
import { ArrowLeft, ArrowRight, Feather, Leaf, NotebookPen, RotateCcw, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import RapportThread from './components/RapportThread.jsx'
import MotionToggle from './components/MotionToggle.jsx'
import { responseChoices, strategyNames } from './data/mockData.js'

export default function Review({ result, onWaiting, onProgress, onReplay, paused, reducedMotion, onTogglePaused }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [mobileTab, setMobileTab] = useState('moment')
  const choice = responseChoices[activeIndex][result.responses[activeIndex].choiceIndex]
  const turn = result.client.turns[activeIndex]

  return <motion.main className="review-page page-enter" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .26 }}>
    <header className="review-header"><button className="session-back" onClick={onWaiting}><ArrowLeft size={15} /><span>Waiting room</span></button><div className="review-header-center"><span>REVIEW · CASE {result.client.level}</span><i>·</i><strong>{result.client.name}</strong></div><div className="review-header-actions"><MotionToggle paused={paused} onClick={onTogglePaused} compact /><button className="review-progress-link" onClick={onProgress}>Your progress <ArrowRight size={13} /></button></div></header>
    <section className="review-heading"><div><span className="eyebrow">FIVE MOMENTS TO NOTICE</span><h1>Look back with care.</h1><p>Not to grade the conversation. To notice what each response made possible.</p></div><div className="review-session-mark"><Sparkles size={17} /><span>ONE<br />CONVERSATION</span></div></section>
    <nav className="review-mobile-tabs" aria-label="Review panels"><button className={mobileTab === 'moment' ? 'tab-selected' : ''} onClick={() => setMobileTab('moment')}>Moment</button><button className={mobileTab === 'thread' ? 'tab-selected' : ''} onClick={() => setMobileTab('thread')}>Rapport thread</button><button className={mobileTab === 'notes' ? 'tab-selected' : ''} onClick={() => setMobileTab('notes')}>Notes</button></nav>
    <div className="review-workspace">
      <aside className={`review-thread-column review-mobile-${mobileTab}`}><RapportThread entries={result.responses.map(({ choiceIndex }, index) => ({ strategy: responseChoices[index][choiceIndex].strategy }))} activeIndex={activeIndex} onSelect={setActiveIndex} paused={paused} label /><p className="review-thread-caption">Choose a moment<br />to revisit it.</p></aside>
      <section className={`review-moment review-mobile-${mobileTab}`} aria-live="polite">
        <div className="review-moment-top"><span className="moment-index">{String(activeIndex + 1).padStart(2, '0')}</span><span>THE MOMENT</span><span className="moment-difficulty">{result.client.difficulty}</span></div>
        <div className="review-client-prompt"><span className="review-quote">“</span><p>{turn.clientLine}</p></div>
        <div className="review-choice-chosen"><span>YOUR RESPONSE <i>· {strategyNames[choice.strategy]}</i></span><p>{choice.text}</p></div>
        <div className="review-response"><span>{result.client.name.split(' ')[0]} responded</span><p>{turn.replies[result.responses[activeIndex].choiceIndex]}</p></div>
        <div className="choice-explanation"><span className="explanation-mark"><Leaf size={14} /></span><div><span className="eyebrow">A WAY TO UNDERSTAND THE CHOICE</span><p>{choice.explanation}</p></div></div>
        <button className="replay-button" onClick={() => onReplay(activeIndex)}><RotateCcw size={14} /> Try this moment again <ArrowRight size={14} /></button>
      </section>
      <aside className={`review-notes review-mobile-${mobileTab}`} aria-label="Student and expert notes">
        <div className="review-notes-heading"><NotebookPen size={16} /><span>NOTES FROM THIS ROOM</span></div>
        <section className="note-comparison student-review-note"><span className="review-note-label"><span className="note-student-avatar">S</span> YOUR NOTES</span>
          {result.notes?.trim() ? <p>{result.notes}</p> : <p className="note-empty">No notes this time. That’s okay. Noticing is a practice too.</p>}
        </section>
        <section className="note-comparison expert-review-note"><span className="review-note-label"><span className="expert-note-spark">✳</span> EXPERT NOTE</span><p>{turn.expertNote}</p></section>
        <div className="review-note-foot">Different responses reveal different things. Stay curious about your own.</div>
      </aside>
    </div>
    <footer className="review-footer"><span><Feather size={13} /> This reflection is for learning, not assessment.</span><div><button className="review-room-button" onClick={onWaiting}>Return to room</button><button className="review-progress-button" onClick={onProgress}>See your progress <ArrowRight size={14} /></button></div></footer>
  </motion.main>
}
