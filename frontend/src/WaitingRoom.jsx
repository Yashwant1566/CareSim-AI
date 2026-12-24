import { ArrowRight, ArrowUpRight, BookOpen, CircleHelp, DoorOpen, Flower2, Sparkles } from 'lucide-react'
import { motion } from 'framer-motion'
import ClientPortrait from './components/ClientPortrait.jsx'
import { clients } from './data/mockData.js'

export default function WaitingRoom({ onSelectClient, onBack, onProgress, paused, onTogglePaused }) {
  return <motion.main className="spatial-waiting-room" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: .48, ease: [.2, .75, .25, 1] }}>
    <header className="spatial-header">
      <button className="spatial-wordmark" onClick={onBack}><span className="wordmark-glyph"><Flower2 size={18} /></span><span>THE PRACTICE ROOM</span></button>
      <nav aria-label="Practice navigation"><span className="spatial-nav-current"><i /> Waiting room</span><button onClick={onProgress}>Progress <ArrowUpRight size={14} /></button><button className="spatial-motion-button" onClick={onTogglePaused} aria-pressed={paused}>{paused ? 'Resume motion' : 'Pause motion'}</button></nav>
    </header>

    <section className="spatial-waiting-intro" aria-labelledby="waiting-title">
      <div className="spatial-intro-copy"><span className="spatial-kicker"><i /> A ROOM FOR PRACTICE <span>01 / 03</span></span><h1 id="waiting-title">Someone is<br /><em>waiting to be heard.</em></h1><p>Choose a fictional client. Listen to the whole story. There is no script to get right.</p></div>
      <aside className="spatial-orientation-note"><span className="orientation-icon"><BookOpen size={19} /></span><div><span>BEFORE YOU BEGIN</span><strong>Presence before answers.</strong><p>Speak naturally. Margaret will respond to your words and remember what you have talked about.</p></div><i className="orientation-orbit" /></aside>
      <div className="spatial-room-coordinate"><span>SESSION SPACE</span><i /><span>LISTEN / RESPOND</span></div>
    </section>

    <section className="spatial-client-gallery" aria-label="Fictional clients">
      {clients.map((client, index) => <motion.a
        className={`spatial-client-card ${client.id === 'margaret' ? 'spatial-client-featured' : 'spatial-client-secondary'} spatial-client-${client.color}`}
        key={client.id}
        href={`#meet-${client.id}`}
        onClick={(event) => { event.preventDefault(); onSelectClient(client) }}
        whileHover={paused ? undefined : { y: -5, rotateX: 1.2 }}
        whileTap={paused ? undefined : { scale: .99 }}
        transition={{ type: 'spring', stiffness: 240, damping: 25 }}
        aria-label={`Meet fictional client ${client.name}, age ${client.age}. ${client.openingLine}`}
      >
        <span className="client-spatial-index"><span>CASE / {client.level}</span><span>FICTIONAL CLIENT</span><ArrowUpRight size={15} /></span>
        <div className="client-spatial-art"><div className="client-art-depth client-art-depth-back" /><div className="client-art-depth client-art-depth-front" /><ClientPortrait client={client} size="card" /><span className="client-art-caption">{client.id === 'margaret' ? 'A MORNING AT HOME' : client.difficulty.toUpperCase()}</span></div>
        <div className="client-spatial-copy">
          <div className="client-spatial-heading"><div><h2>{client.name}</h2><span>{client.age} years <i>·</i> {client.pronouns}</span></div><span className="client-spatial-status"><i /> HERE NOW</span></div>
          <div className="client-spatial-concern"><span>WHAT BRINGS THEM HERE</span><p>{client.concern}</p></div>
          <blockquote>{client.openingLine}</blockquote>
          <span className="client-spatial-action">{client.id === 'margaret' ? 'Speak with Margaret' : 'Enter conversation'} <span><ArrowRight size={17} /></span></span>
        </div>
      </motion.a>)}
    </section>

    <section className="spatial-safety-bar"><span className="safety-orbit"><CircleHelp size={17} /></span><p><strong>Fictional training tool.</strong> These conversations are for skills practice, not therapy or clinical assessment.</p><span className="safety-seal"><Sparkles size={13} /> TAKE YOUR TIME</span></section>
    <footer className="spatial-waiting-footer"><span><DoorOpen size={14} /> THE ROOM OPENS AT YOUR PACE</span><span>LISTEN <i /> REFLECT <i /> RESPOND</span></footer>
  </motion.main>
}
