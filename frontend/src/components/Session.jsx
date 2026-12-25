import { useEffect, useRef, useState } from 'react'
import { ArrowRight, BookOpen, Headphones, Keyboard, MessagesSquare, Mic, Pause, Play, Send, Square, Volume2, VolumeX, X } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import Room from './Room.jsx'
import { Action, Brand, Dialog, IconButton, MotionControl } from './Controls.jsx'
import RapportThread from './RapportThread.jsx'
import VoiceMeter from './VoiceMeter.jsx'
import useSpeechRecognition from '../hooks/useSpeechRecognition.js'
import useSpeechSynthesis from '../hooks/useSpeechSynthesis.js'
import usePracticeSession from '../hooks/usePracticeSession.js'

function Timer({ frozen }) {
  const [seconds,setSeconds]=useState(0)
  useEffect(()=>{
    if(frozen)return
    const interval=setInterval(()=>setSeconds(n=>n+1),1000)
    return ()=>clearInterval(interval)
  },[frozen])
  return <span className="timer"><i/>{[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')}</span>
}
function Handoff({home}) {
  return <section className="handoff" role="alert"><Headphones size={40}/><h1>Let’s pause here.</h1><p>Take a moment away from the simulation. Please speak with your trainer now and let them know you need support.</p><Action onClick={home}>Return home <ArrowRight/></Action></section>
}
function Records({ client, responses, notes, setNotes, tab, setTab, close, still }) {
  const log=useRef(null)
  useEffect(()=>{if(log.current)log.current.scrollTop=log.current.scrollHeight},[tab,responses])
  return <motion.aside className="records glass" aria-label="Session resources" initial={{opacity:0,x:still?0:26}} animate={{opacity:1,x:0}} exit={{opacity:0,x:still?0:26}}>
    <div className="row">{['Transcript','Notes','Rapport'].map(t=><button key={t} aria-pressed={t===tab} onClick={()=>setTab(t)}>{t}</button>)}<IconButton label="Close panel" onClick={close}><X/></IconButton></div>
    {tab==='Transcript' && <div className="log" ref={log}><small>{client.name}</small><p>{client.turns?.[0].clientLine??client.openingLine}</p>
      {responses.map(r=><div key={r.turnIndex}><small>You</small><p>{r.studentText}</p><small>{client.name}</small><p>{r.reply}</p>{client.turns?.[r.turnIndex+1] && <p>{client.turns[r.turnIndex+1].clientLine}</p>}</div>)}
    </div>}
    {tab==='Notes' && <><strong>Case notebook</strong><p>{client.concern}</p><label>Your observations<textarea maxLength={8000} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="What did you notice?" rows={7}/></label><small>Saved privately with your review. Use fictional details only.</small></>}
    {tab==='Rapport' && <RapportThread entries={responses} paused={still}/>}
  </motion.aside>
}

export default function Session({client,initialNotes,home,paused,toggle,still,...props}) {
  const [notes,setNotes]=useState(initialNotes)
  const [draft,setDraft]=useState('')
  const [typing,setTyping]=useState(false)
  const [muted,setMuted]=useState(false)
  const [panel,setPanel]=useState('')
  const [modal,setModal]=useState('')
  const draftInput=useRef(null)
  const {supported,speak,speaking,cancel,beat,voiceError}=useSpeechSynthesis()
  const blocked=useRef(false)
  blocked.current=Boolean(modal || muted)
  const {live,responses,pending,error,distressed,send,finish}=usePracticeSession({
    ...props,client,cancel,playReply:text=>{if(!blocked.current && supported)speak(text)},
  })
  const mic=useSpeechRecognition(text=>{
    setDraft(previous=>[previous.trim(),text].filter(Boolean).join(' '))
    setTyping(true)
  })
  const last=responses.at(-1)
  const complete=!live && responses.length>=client.turns.length
  const line=client.turns?.[responses.length]?.clientLine ?? last?.reply ?? client.openingLine
  const editing=typing || !mic.supported || Boolean(mic.error)
  const phase=modal?'paused':mic.listening?'listening':pending?'processing':speaking?'speaking':'idle'
  const name=client.name.split(' ')[0]
  const status={idle:editing?'Your response':'Tap to speak',listening:'Listening…',processing:pending==='review'?'Preparing your review…':name+' is thinking…',speaking:name+' is speaking',paused:'Session paused'}
  useEffect(()=>{if(editing && !mic.listening)draftInput.current?.focus()},[editing,mic.listening])
  useEffect(()=>{
    function escape(event){if(event.key==='Escape' && !modal)setPanel('')}
    window.addEventListener('keydown',escape)
    return ()=>window.removeEventListener('keydown',escape)
  },[modal])
  function pause(type){
    cancel()
    if(mic.listening) mic.stop()
    setModal(type)
  }
  async function submit(event) {
    event.preventDefault()
    if(pending || mic.listening || modal || !draft.trim())return
    if(await send(draft.trim())){setDraft('');setTyping(false)}
  }
  if(distressed)return <Handoff home={home}/>
  return <section className={'simulation phase-'+phase}>
    <Room client={client} still={still} phase={phase} mood={last?.mood} beat={beat}/>
    <header className="topbar">
      <Brand onClick={()=>pause('leave')}/>
      <div className="session-title glass"><span>{client.name} · {client.age}</span><Timer frozen={Boolean(modal)}/></div>
      <div className="tools"><MotionControl paused={paused} toggle={toggle}/><IconButton label="Pause session" onClick={()=>pause('pause')}><Pause/></IconButton>
        <button className="end" disabled={Boolean(pending) || mic.listening} onClick={()=>responses.length ? finish(notes) : pause('leave')}>{pending==='review'?'Reviewing…':'End session'}</button></div>
    </header>
    <div className="access glass">
      <IconButton label="Transcript" aria-pressed={panel==='Transcript'} onClick={()=>setPanel(panel==='Transcript'?'':'Transcript')}><MessagesSquare/></IconButton>
      <IconButton label="Case notebook" aria-pressed={panel==='Notes'} onClick={()=>setPanel(panel==='Notes'?'':'Notes')}><BookOpen/></IconButton>
      <IconButton label="Pause and ask supervisor" onClick={()=>pause('help')}><Headphones/></IconButton>
    </div>
    <AnimatePresence>{panel && <Records {...{client,responses,notes,setNotes,tab:panel,setTab:setPanel,still}} close={()=>setPanel('')}/>}</AnimatePresence>
    <section className="conversation" aria-label="Voice conversation">
      <div className="caption glass">
        <div className="row"><small>{name} · Fictional {live?'resident':'client'}</small>
          <IconButton label={speaking?'Stop playback':'Play latest words'} disabled={!supported||mic.listening||Boolean(pending)} onClick={()=>speaking?cancel():speak(line)}>{speaking?<Square/>:<Play/>}</IconButton>
        </div>
        <p aria-live="polite">{line}</p>
      </div>
      <form className="dock glass" onSubmit={submit}>
        {(error||mic.error||voiceError) && <p className="warning" role="alert">{error||mic.error||voiceError}</p>}
        {mic.listening && <p className="interim">{mic.interim||'Speak naturally. You can edit before sending.'}</p>}
        {editing && !complete && !mic.listening && <div className="typebox">
          <textarea ref={draftInput} aria-label={'Your reply to '+name} value={draft} maxLength={2000} rows={2} readOnly={Boolean(pending)}
            onChange={e=>setDraft(e.target.value)} placeholder="Type or edit your response…"
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing)submit(e)}}/>
          <IconButton className="send" type="submit" label="Send response" disabled={!draft.trim()||Boolean(pending)}><Send/></IconButton>
        </div>}
        {complete?<Action type="button" onClick={()=>finish(notes)}>Review conversation <ArrowRight/></Action>:<>
          <div className="instruments">
            <IconButton label={muted?'Enable voice replies':'Mute voice replies'} disabled={!supported} aria-pressed={muted} onClick={()=>{cancel();setMuted(!muted)}}>{muted?<VolumeX/>:<Volume2/>}</IconButton>
            <VoiceMeter listening={mic.listening} speaking={speaking} beat={beat} still={still}/>
            <IconButton className="mic" label={mic.listening?'Stop listening':'Speak your reply'} aria-pressed={mic.listening} disabled={!mic.supported||Boolean(pending)} onClick={()=>{cancel();if(mic.listening)mic.stop();else mic.start()}}>{mic.listening?<Square fill="currentColor"/>:<Mic/>}</IconButton>
            <VoiceMeter speaking={speaking} beat={beat} still={still}/>
            <IconButton label={editing?'Hide keyboard':'Type response'} disabled={!mic.supported||mic.listening||Boolean(mic.error)} aria-pressed={editing} onClick={()=>setTyping(!typing)}><Keyboard/></IconButton>
          </div>
          <div role="status">{status[phase]}</div>
        </>}
      </form>
      <small className="disclosure">{live?'Use fictional details only. Messages are sent to Gemini.':'Guided practice with a fictional client.'}</small>
    </section>
    {modal && <Dialog title={modal==='leave'?'Leave this session?':'Session paused'} close={()=>setModal('')}>
      <p>{modal==='help'?live?'Margaret has the right to decline. What could you say to acknowledge her concern and leave the decision with her?':client.turns[Math.min(responses.length,4)].expertNote:modal==='leave'?'Leaving now closes the practice room without a review.':'Take a moment. You can continue when you’re ready.'}</p>
      <div className="row"><Action onClick={()=>setModal('')}>Resume <Play size={16}/></Action>{modal==='leave'?<button onClick={home}>Leave session</button>:<button onClick={()=>setModal('help')}>Supervisor hint</button>}</div>
    </Dialog>}
  </section>
}
