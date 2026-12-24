import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Landing from './Landing.jsx'
import WaitingRoom from './WaitingRoom.jsx'
import Session from './components/Session.jsx'
import DoorTransition from './components/DoorTransition.jsx'
import Review from './Review.jsx'
import Progress from './Progress.jsx'
import { skillLabels } from './data/mockData.js'
import './styles.css'

export default function App() {
  const [view, setView] = useState('landing')
  const [paused, setPaused] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)
  const [doorOpen, setDoorOpen] = useState(false)
  const [priorResponses, setPriorResponses] = useState([])
  const [sessionKey, setSessionKey] = useState(0)
  const [sessionResult, setSessionResult] = useState(null)
  const togglePaused = useCallback(() => setPaused((value) => !value), [])
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener?.('change', update)
    return () => query.removeEventListener?.('change', update)
  }, [])
  const selectClient = useCallback((client) => { setSelectedClient(client); setPriorResponses([]); setSessionResult(null); setDoorOpen(true) }, [])
  const finishDoor = useCallback(() => { setDoorOpen(false); setView('session') }, [])
  const replayMoment = (index) => {
    setPriorResponses(sessionResult.responses.slice(0, index))
    setSessionKey((value) => value + 1)
    setView('session')
  }
  const progressSkills = sessionResult?.skills ?? Object.fromEntries(skillLabels.map((skill) => [skill.key, skill.seed]))

  return <div className={`app-shell ${paused ? 'app-motion-paused' : ''}`}>
    <AnimatePresence mode="wait">
      {view === 'landing' && <Landing key="landing" onEnter={() => setView('waiting')} paused={paused} reducedMotion={reducedMotion} onTogglePaused={togglePaused} />}
      {view === 'waiting' && <WaitingRoom key="waiting" onSelectClient={selectClient} onBack={() => setView('landing')} onProgress={() => setView('progress')} paused={paused} onTogglePaused={togglePaused} />}
      {view === 'session' && selectedClient && <Session key={`${sessionKey}-${selectedClient.id}`} client={selectedClient} priorResponses={priorResponses} initialNotes={sessionResult?.notes || ''} onLeave={() => setView('waiting')} onFinish={(result) => { setSessionResult(result); setView('review') }} paused={paused} reducedMotion={reducedMotion} onTogglePaused={togglePaused} />}
      {view === 'review' && sessionResult && <Review key="review" result={sessionResult} onWaiting={() => setView('waiting')} onProgress={() => setView('progress')} onReplay={replayMoment} paused={paused} reducedMotion={reducedMotion} onTogglePaused={togglePaused} />}
      {view === 'progress' && <Progress key="progress" skills={progressSkills} hasSession={Boolean(sessionResult)} onWaiting={() => setView('waiting')} onReview={() => setView('review')} paused={paused} reducedMotion={reducedMotion} onTogglePaused={togglePaused} />}
    </AnimatePresence>
    <DoorTransition open={doorOpen} paused={paused} reducedMotion={reducedMotion} onComplete={finishDoor} />
  </div>
}
