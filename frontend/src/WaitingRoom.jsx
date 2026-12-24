import { ArrowRight, ArrowUpRight, BookOpen, CircleHelp, DoorOpen, Flower2 } from 'lucide-react'
import { motion } from 'framer-motion'
import ClientPortrait from './components/ClientPortrait.jsx'
import { clients } from './data/mockData.js'

export default function WaitingRoom({ onSelectClient, onBack, onProgress, paused, onTogglePaused }) {
  return (
    <motion.main className="waiting-room page-enter" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .32 }}>
      <header className="room-header">
        <button className="wordmark room-wordmark" onClick={onBack}><span className="wordmark-icon"><Flower2 size={18} /></span><span>THE PRACTICE ROOM</span></button>
        <nav className="room-nav" aria-label="Practice navigation">
          <span className="nav-active">Waiting room</span>
          <button onClick={onProgress}>Progress <ArrowUpRight size={13} /></button>
          <button className="animation-toggle" onClick={onTogglePaused} aria-pressed={paused} title={paused ? 'Resume animations' : 'Pause animations'}>{paused ? 'Resume motion' : 'Pause motion'}</button>
        </nav>
      </header>

      <section className="waiting-intro" aria-labelledby="waiting-title">
        <div className="waiting-intro-copy"><span className="eyebrow">WAITING ROOM · 03 PEOPLE HERE</span><h1 id="waiting-title">Choose a person<br /><em>to meet.</em></h1><p>Each conversation starts in its own place. You can follow what matters to them, one response at a time.</p></div>
        <div className="room-note"><span className="room-note-mark"><BookOpen size={20} /></span><div><strong>Take a breath before you begin.</strong><p>You don’t need a perfect question. A little curiosity is enough.</p></div><span className="room-note-index">NOTE 01</span></div>
        <span className="intro-thread-mark" aria-hidden="true">01 <i /> CHOOSE A STORY</span>
      </section>

      <section className="client-collection" aria-label="Fictional clients">
        {clients.map((client, index) => <motion.a className={`client-card client-${client.color}`} key={client.id} href={`#meet-${client.id}`} onClick={(event) => { event.preventDefault(); onSelectClient(client) }} whileHover={paused ? undefined : { y: -5 }} whileTap={paused ? undefined : { scale: .988 }} transition={{ duration: .18 }} aria-label={`Meet fictional client ${client.name}, age ${client.age}. ${client.openingLine}`}>
          <span className="client-card-number">CASE {client.level} <ArrowUpRight size={14} /></span>
          <div className="client-art-wrap"><span className="portrait-name-tag">FICTIONAL CLIENT</span><ClientPortrait client={client} /></div>
          <div className="client-card-copy"><div className="client-heading-row"><span><h2>{client.name}</h2><span className="client-age">{client.age} · {client.pronouns}</span></span><span className={`difficulty difficulty-${client.color}`}>{client.difficulty}</span></div>
            <blockquote>{client.openingLine}</blockquote>
            <div className="client-concern"><span>HERE WITH</span><p>{client.concern}</p></div>
            <span className="meet-client">Begin this conversation <ArrowRight size={15} /></span>
          </div>
        </motion.a>)}
      </section>

      <section className="room-safety"><div className="safety-rule"><span className="safety-icon"><CircleHelp size={16} /></span><p>These people and situations are fictional. This room is for skills practice, not therapy or clinical assessment.</p></div><button className="safety-link" onClick={() => window.alert('You can pause the practice and ask your supervisor at any time. You are not expected to continue a conversation that feels uncomfortable.')}>A note about practice <ArrowUpRight size={13} /></button></section>
      <footer className="room-footer"><span>THE PRACTICE ROOM <i>·</i> A TRAINING TOOL</span><span><span className="footer-thread" />LISTEN · REFLECT · RESPOND</span></footer>
      <div className="door-transition-preview" aria-hidden="true"><DoorOpen size={14} /><span>A room opens when you’re ready</span></div>
    </motion.main>
  )
}
