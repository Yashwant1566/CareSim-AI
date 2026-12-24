import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import ClientPortrait from './ClientPortrait.jsx'

export default function Room({ client, still, phase='idle', mood, beat, hero=false }) {
  const canvas = useRef(null)
  const stage = useRef(null)
  const room = useRef(null)
  const current = useRef({})
  const [loaded, setLoaded] = useState(false)
  current.current = { phase, mood, still, beat }
  const margaret = client.id === 'margaret'

  useEffect(() => {
    const element = canvas.current
    if (!margaret || !element) return
    let active = true
    const lost = () => { setLoaded(false); stage.current?.dispose(); stage.current = null }
    element.addEventListener('webglcontextlost', lost)
    import('../scene/stage.js').then(({ mountStage }) => {
      if (!active || !element.getContext('webgl2', {alpha:true, antialias:true})) return
      stage.current = mountStage(element, current)
      setLoaded(true)
    }).catch(() => setLoaded(false))
    return () => {
      active = false
      element.removeEventListener('webglcontextlost', lost)
      stage.current?.dispose()
      stage.current = null
    }
  }, [margaret])
  useEffect(() => { stage.current?.refresh() }, [phase, still, mood])
  useEffect(() => {
    if (!hero || still || !matchMedia('(pointer:fine)').matches) return
    const move = event => {
      room.current.style.setProperty('--dx', (event.clientX / innerWidth - .5)*18+'px')
      room.current.style.setProperty('--dy', (event.clientY / innerHeight - .5)*12+'px')
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [hero, still])
  return <div ref={room} className={'room '+(hero?'intro-room':'live-room')}>
    <div className="room-image" />
    <motion.div className="resident" layoutId={still ? undefined : 'resident'} transition={{type:'spring',stiffness:115,damping:23}}>
      {margaret ? <>
        <img className="poster" src="/margaret.webp" alt="Margaret Ellis, a fictional resident" hidden={loaded} />
        <canvas ref={canvas} className={loaded?'ready':''} role="img" aria-label="3D portrait of Margaret Ellis, a fictional resident"/>
      </> : <ClientPortrait client={client}/>}
    </motion.div>
  </div>
}
