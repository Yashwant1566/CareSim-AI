import { useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion'
import Landing from './Landing.jsx'
import Session from './components/Session.jsx'
import Review from './Review.jsx'
import Progress from './Progress.jsx'
import { clients } from './data/mockData.js'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/fraunces/standard.css'
import '@fontsource-variable/fraunces/standard-italic.css'
import './care.css'

export default function App() {
  const [view, setView] = useState('home')
  const [paused, setPaused] = useState(false)
  const [client, setClient] = useState(clients[0])
  const [result, setResult] = useState(null)
  const [replay, setReplay] = useState(null)
  const reduce=useReducedMotion()
  const still=paused || reduce
  const common={paused,still,toggle:()=>setPaused(p=>!p),home:()=>setView('home'),progress:()=>setView('progress')}
  function start(selected=clients[0]) {
    setClient(selected)
    setReplay(null)
    setView('session')
  }
  useEffect(()=>{
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  },[view])
  return <MotionConfig reducedMotion={still?'always':'never'}>
    <div className={'care '+(still?'still':'')}>
      <AnimatePresence mode="popLayout">
        <motion.main key={view} tabIndex={-1} initial={still?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0,pointerEvents:'none'}} transition={{duration:still?0:.42}}>
          {view==='home' && <Landing {...common} start={start}/>}
          {view==='session' && <Session {...common} client={client}
            priorResponses={replay===null?[]:result.responses.slice(0,replay)}
            replaySessionId={replay===null?undefined:result.sessionId}
            initialNotes={replay===null?'':result.notes}
            onFinish={data=>{setResult(data);setView('review')}}/>}
          {view==='review' && <Review {...common} result={result} restart={()=>start(result.client)}
            onReplay={index=>{setClient(result.client);setReplay(index);setView('session')}}/>}
          {view==='progress' && <Progress {...common} result={result} review={()=>setView('review')} start={()=>start()}/>}
        </motion.main>
      </AnimatePresence>
    </div>
  </MotionConfig>
}
