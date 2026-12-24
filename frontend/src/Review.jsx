import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, ChartNoAxesColumn, RotateCcw } from 'lucide-react'
import { Brand, Action, MotionControl } from './components/Controls.jsx'
import RapportThread from './components/RapportThread.jsx'

function Scores({feedback, still}) {
  return <div className="scores">{['Communication','Consent','Dignity'].map((label,i)=>{
    const score=feedback[label.toLowerCase()+'Score']
    return <motion.div key={label} initial={still?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:still?0:i*.12}}>
      <div className="row"><h3>{label}</h3><span>{score} / 100</span></div>
      <div className="track"><motion.div initial={still?false:{scaleX:0}} animate={{scaleX:score/100}} transition={{duration:still?0:.9,delay:still?0:i*.14}}/></div>
    </motion.div>
  })}</div>
}

export default function Review({result,home,progress,onReplay,restart,paused,toggle,still}) {
  const [index,select]=useState(0)
  const {client,responses,notes,feedback}=result
  const current=responses[index]
  const first=client.name.split(' ')[0]
  return <div className="report">
    <header className="topbar"><Brand onClick={home}/><div className="tools"><MotionControl paused={paused} toggle={toggle}/><button className="progress-link glass" onClick={progress}><ChartNoAxesColumn size={18}/>My progress</button></div></header>
    <section className="wrap">
      <div className="eyebrow">Session review · {client.name}</div>
      <h1>Time to <em>reflect.</em></h1>
      {feedback && <>
        <p className="summary">{feedback.summary}</p>
        <small>AI feedback based on {responses.length} {responses.length===1?'exchange':'exchanges'} · For practice only</small>
        <Scores feedback={feedback} still={still}/>
        <div className="findings">{[feedback.strengths,feedback.suggestions].map((items,i)=><article key={i}><h3>{i?'Try next time':'What worked'}</h3>
          <ul>{items.map((item,j)=><li key={j}>{item}</li>)}</ul></article>)}</div>
      </>}
      <div className="review-grid">
        <RapportThread entries={responses} activeIndex={index} onSelect={select} paused={still}/>
        <article className="moment">
          <div className="row"><button aria-label="Previous turn" disabled={!index} onClick={()=>select(index-1)}><ArrowLeft/></button>
            <small>Exchange {index+1} of {responses.length}</small><button aria-label="Next turn" disabled={index===responses.length-1} onClick={()=>select(index+1)}><ArrowRight/></button></div>
          <div aria-live="polite">
            <small>{first}</small><p>{current.prompt}</p>
            <small>You</small><p>{current.studentText}</p>
            <small>{first}</small><p>{current.reply}</p>
          </div>
          <button className="replay" onClick={()=>onReplay(index)}><RotateCcw size={17}/> Try this moment again</button>
        </article>
        <aside><h3>{feedback?'AI coaching':'Trainer note'}</h3><p>{current.explanation}</p><h3>Your notes</h3><p>{notes.trim()||'No notes recorded.'}</p></aside>
      </div>
      <div className="intro-actions"><Action still={still} onClick={restart}>Start again <RotateCcw size={18}/></Action><button onClick={home}>Return home</button></div>
    </section>
  </div>
}
