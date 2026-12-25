import { useEffect, useRef } from 'react'
import { Orbit, Play, X } from 'lucide-react'
import { motion } from 'framer-motion'

export function Brand({ onClick }) {
  return <button className="brand" onClick={onClick} aria-label="CareSim AI home">
    <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
      <path fill="#3d6b58" d="M20 36C3 31 0 23 1 12q17 2 19 24"/>
      <path fill="#86a383" d="M20 36Q19 16 39 12q1 18-19 24"/>
      <path fill="#52775d" d="M20 23Q8 11 20 1q12 10 0 22"/>
    </svg>CareSim<span>AI</span>
  </button>
}
export function IconButton({ label, children, className='', ...props }) {
  return <button type="button" className={'round '+className} title={label} aria-label={label} {...props}>{children}</button>
}
export function MotionControl({paused,toggle}) {
  return <IconButton label={paused?'Resume animations':'Pause animations'} aria-pressed={paused} onClick={toggle}>{paused?<Play/>:<Orbit/>}</IconButton>
}
export function Action({ children, still, ...props }) {
  return <motion.button className="primary" whileHover={still?{}:{y:-3}} whileTap={still?{}:{scale:.965}} transition={{type:'spring',stiffness:310,damping:19}} {...props}>{children}</motion.button>
}
export function Dialog({ title, children, close }) {
  const ref=useRef(null)
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog ref={ref} aria-label={title} onCancel={close} onClick={event=>{if(event.target===ref.current)close()}}>
    <div className="dialog-body"><div className="row"><h2>{title}</h2><IconButton label="Close" onClick={close}><X/></IconButton></div>{children}</div>
  </dialog>
}
