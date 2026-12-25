import { useState, useEffect } from 'react'
import { api } from './api.js'
import { clients } from './data/mockData.js'
import { scriptedResponse } from './data/conversationEngine.js'
import { ArrowRight } from 'lucide-react'
import { Brand, Action, MotionControl } from './components/Controls.jsx'
import { skillLabels } from './data/mockData.js'
import SkillPlant from './components/SkillPlant.jsx'

function restoredReview(session) {
  const client=clients.find(c=>c.id===session.scenarioId) || clients[0]
  const responses=session.guided
    ? session.guided.responses.map((text,index)=>scriptedResponse(client,text,index))
    : session.turns.filter(t=>t.role==='student').map((student,index)=>{
        const answer=session.turns[2*index+2]
        return {turnIndex:index,studentText:student.content,prompt:session.turns[index*2].content,
          reply:answer.content,...answer.coaching}
      })
  return {client,responses,notes:session.notes,feedback:session.feedback,sessionId:session.id,
    skills:session.guided?.skills || session.feedback.skills}
}

export default function Progress({home,review,start,paused,toggle,still,account}) {
  const [history,setHistory]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  const [busy,setBusy]=useState('')
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let active=true
    setLoading(true)
    setError('')
    api.history().then(({sessions})=>{if(active)setHistory(sessions)})
      .catch(err=>{if(active)setError(err.message)})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[attempt])
  async function open(id){
    setBusy(id)
    try {
      const {session}=await api.getSession(id)
      review(restoredReview(session))
    } catch(err){setError(err.message)}
    finally{setBusy('')}
  }
  const result=history[0]
  const resident=row=>clients.find(c=>c.id===row.scenarioId)?.name || clients[0].name
  return <div className="report">
    <header className="topbar"><Brand onClick={home}/><div className="tools"><button className="account-link glass" onClick={account}>Account</button><button className="progress-link glass" onClick={home}>Home</button></div></header>
    <section className="wrap">
      <div className="eyebrow">My progress</div><h1>Skills take <em>root.</em></h1>
      {error && <p role="alert">{error} <button onClick={()=>retry(n=>n+1)}>Retry</button></p>}
      {loading ? <p className="summary">Loading your progress…</p> : <>
      <p className="summary">{result?'Practice estimates from your latest conversation with '+resident(result)+'.':'Complete a conversation and review it to see how you used these four skills.'}</p>
      <div className="garden">{skillLabels.map((skill,i)=><SkillPlant key={skill.key} skill={skill} index={i} score={result?.skills[skill.key]} paused={paused} reducedMotion={still}/>)}</div>
      <div className="intro-actions"><Action still={still} onClick={result?()=>open(result.id):start}>{result?'Review conversation':'Begin Simulation'} <ArrowRight/></Action><button onClick={home}>Return home</button></div>
      {history.length>0 && <section className="history">
        <h2>Practice history</h2>
        {history.map(row=><button key={row.id} disabled={Boolean(busy)} onClick={()=>open(row.id)}>
          <span><strong>{resident(row)}</strong><small>{new Date(row.endedAt).toLocaleString()}</small></span>
          <span>{row.turnCount} {row.turnCount===1?'exchange':'exchanges'}</span>
          <span>{busy===row.id?'Opening…':row.overallScore!=null?row.overallScore+'/100':'Guided'} <ArrowRight size={18}/></span>
        </button>)}
      </section>}
      </>}
    </section>
  </div>
}
