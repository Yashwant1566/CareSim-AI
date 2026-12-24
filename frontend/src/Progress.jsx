import { ArrowLeft, ArrowRight, Flower2, Sprout } from 'lucide-react'
import { motion } from 'framer-motion'
import SkillPlant from './components/SkillPlant.jsx'
import MotionToggle from './components/MotionToggle.jsx'
import { skillLabels } from './data/mockData.js'

export default function Progress({ skills, hasSession, onWaiting, onReview, paused, reducedMotion, onTogglePaused }) {
  return <motion.main className="progress-page page-enter" initial={{ opacity: 0, y: 7 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: reducedMotion ? 0 : .28 }}>
    <header className="progress-header"><button className="session-back" onClick={onWaiting}><ArrowLeft size={15} />Waiting room</button><a className="wordmark progress-wordmark" href="#progress"><span className="wordmark-icon"><Flower2 size={17} /></span><span>THE PRACTICE ROOM</span></a><div className="progress-header-actions"><MotionToggle paused={paused} onClick={onTogglePaused} compact /><span className="progress-header-note"><Sprout size={15} /> SMALL THINGS GROW</span></div></header>
    <section className="progress-intro"><div><span className="eyebrow">YOUR PRACTICE · A LIVING RECORD</span><h1>Skills take root<br /><em>over time.</em></h1><p>Not scores to chase. Small signs of the ways you’re learning to stay, notice, and respond.</p></div><div className="progress-side-note"><span>✳</span><p>Every conversation<br />leaves a little trace.</p><i>KEEP NOTICING</i></div></section>
    <section className="plant-garden" aria-label="Counselling skills practice growth">{skillLabels.map((skill, index) => <SkillPlant key={skill.key} skill={skill} score={skills[skill.key] ?? skill.seed} index={index} paused={paused} reducedMotion={reducedMotion} />)}</section>
    <section className="progress-reflection"><span className="reflection-stem"><i /><i /><i /></span><div><span className="eyebrow">A THOUGHT TO KEEP</span><p>“The quality of your attention is where the next question begins.”</p></div><span className="reflection-credit">A NOTE FOR THE NEXT ROOM</span></section>
    <footer className="progress-footer"><span>TRAINING TOOL · NOT THERAPY OR CLINICAL ASSESSMENT</span><div>{hasSession && <button className="progress-review-link" onClick={onReview}>Last conversation review <ArrowRight size={13} /></button>}<button className="progress-room-button" onClick={onWaiting}>Back to the waiting room <ArrowRight size={14} /></button></div></footer>
  </motion.main>
}
