import { ArrowRight } from 'lucide-react'
import { Brand, Action, MotionControl } from './components/Controls.jsx'
import { skillLabels } from './data/mockData.js'
import SkillPlant from './components/SkillPlant.jsx'

export default function Progress({result,home,review,start,paused,toggle,still}) {
  return <div className="report">
    <header className="topbar"><Brand onClick={home}/><div className="tools"><MotionControl paused={paused} toggle={toggle}/><button className="progress-link glass" onClick={home}>Home</button></div></header>
    <section className="wrap">
      <div className="eyebrow">My progress</div><h1>Skills take <em>root.</em></h1>
      <p className="summary">{result?'Practice estimates from your latest conversation with '+result.client.name+'.':'Complete a conversation and review it to see how you used these four skills.'}</p>
      <div className="garden">{skillLabels.map((skill,i)=><SkillPlant key={skill.key} skill={skill} index={i} score={result?.skills[skill.key]} paused={paused} reducedMotion={still}/>)}</div>
      <div className="intro-actions"><Action still={still} onClick={result?review:start}>{result?'Review conversation':'Begin Simulation'} <ArrowRight/></Action><button onClick={home}>Return home</button></div>
    </section>
  </div>
}
