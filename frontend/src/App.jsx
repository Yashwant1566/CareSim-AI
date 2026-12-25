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
import Account from './components/Account.jsx'
import { api, setOwner } from './api.js'

export default function App() {
  const [view, setView] = useState('home')
  const [paused, setPaused] = useState(false)
  const [client, setClient] = useState(clients[0])
  const [result, setResult] = useState(null)
  const [replay, setReplay] = useState(null)
  const reduce=useReducedMotion()
  const still=paused || reduce
  const [user,setUser]=useState(null)
  const [intent,setIntent]=useState('')
  const [checking,setChecking]=useState(true)
  function switchAccount(next) {
    setOwner(next?.id)
    setUser(next)
    setResult(null)
    setReplay(null)
    setView(next && ['session','progress'].includes(intent)?intent:'home')
    setIntent('')
    try { localStorage.setItem('care-account-change',String(Date.now())) } catch { /* Storage may be disabled. */ }
  }
  useEffect(()=>{
    let active=true
    function reset(expired) {
      active=false
      setChecking(false)
      setOwner(null)
      setUser(null)
      setResult(null)
      setReplay(null)
      setView('home')
      setIntent(expired?'expired':'')
    }
    const expire=()=>reset(true)
    const otherTab=e=>{if(e.key==='care-account-change')window.location.reload()}
    window.addEventListener('session-expired',expire)
    window.addEventListener('storage',otherTab)
    api.me().then(({user})=>{
      if(active){setOwner(user?.id);setUser(user)}
    }).catch(()=>{}).finally(()=>{if(active)setChecking(false)})
    return ()=>{
      active=false
      window.removeEventListener('session-expired',expire)
      window.removeEventListener('storage',otherTab)
    }
  },[])
  const common={user,checking,account:()=>setIntent('account'),paused,still,toggle:()=>setPaused(p=>!p),home:()=>setView('home'),progress:()=>user?setView('progress'):setIntent('progress')}
  function start(selected=clients[0]) {
    setClient(selected)
    setReplay(null)
    if(user)setView('session')
    else setIntent('session')
  }
  useEffect(()=>{
    window.scrollTo(0,0)
    document.querySelector('main')?.focus({preventScroll:true})
  },[view])
  return <MotionConfig reducedMotion={still?'always':'never'}>
    <div className={'care '+(still?'still':'')}>
      {intent && !checking && <Account user={user} signingIn={intent==='account'} expired={intent==='expired'} close={()=>setIntent('')} onChange={switchAccount}/>}
      <AnimatePresence mode="popLayout" key={user?.id || 'public'}>
        <motion.main key={view} tabIndex={-1} initial={still?false:{opacity:0}} animate={{opacity:1}} exit={{opacity:0,pointerEvents:'none'}} transition={{duration:still?0:.42}}>
          {view==='home' && <Landing {...common} start={start}/>}
          {view==='session' && <Session {...common} client={client}
            priorResponses={replay===null?[]:result.responses.slice(0,replay)}
            replaySessionId={replay===null?undefined:result.sessionId}
            initialNotes={replay===null?'':result.notes}
            onFinish={data=>{setResult(data);setView('review')}}/>}
          {view==='review' && <Review {...common} result={result} restart={()=>start(result.client)}
            onReplay={index=>{setClient(result.client);setReplay(index);setView('session')}}/>}
          {view==='progress' && <Progress {...common} review={data=>{setResult(data);setView('review')}} start={()=>start()}/>}
        </motion.main>
      </AnimatePresence>
    </div>
  </MotionConfig>
}
