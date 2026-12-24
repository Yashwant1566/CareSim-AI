import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, CirclePause, Flower2, Pause, Play, Sparkles } from 'lucide-react'
import gsap from 'gsap'
import { motion } from 'framer-motion'

const ScrollStory = lazy(() => import('./components/ScrollStory.jsx'))

export default function Landing({ onEnter, paused, reducedMotion, onTogglePaused }) {
  const [introFinished, setIntroFinished] = useState(reducedMotion || paused)
  const heroRef = useRef(null)
  const timelineRef = useRef(null)
  const cursorPathRef = useRef(null)
  const cursorPoints = useRef([])

  useLayoutEffect(() => {
    if (introFinished || paused || reducedMotion) {
      setIntroFinished(true)
      return undefined
    }
    const context = gsap.context(() => {
      const smooth = heroRef.current.querySelector('.landing-thread-smooth')
      const tangle = heroRef.current.querySelector('.landing-thread-tangle')
      const titleLines = heroRef.current.querySelectorAll('.landing-title-line')
      const timeline = gsap.timeline({ onComplete: () => setIntroFinished(true) })
      timelineRef.current = timeline
      gsap.set(smooth, { strokeDasharray: 1100, strokeDashoffset: 1100 })
      gsap.set(tangle, { strokeDasharray: 760, strokeDashoffset: 760, autoAlpha: 0 })
      gsap.set(titleLines, { y: 18, autoAlpha: 0 })
      timeline.to(smooth, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' })
        .to(tangle, { autoAlpha: 0.9, strokeDashoffset: 0, duration: 0.75, ease: 'power1.inOut' }, '-=0.1')
        .to(tangle, { autoAlpha: 0, scale: 0.92, transformOrigin: '50% 50%', duration: 0.55, ease: 'power2.in' })
        .to(smooth, { scaleX: 0.12, scaleY: 0.14, x: 12, y: -2, duration: 0.55, ease: 'power3.inOut' }, '<')
        .to(titleLines, { y: 0, autoAlpha: 1, stagger: 0.12, duration: 0.7, ease: 'power3.out' }, '-=0.2')
        .to(smooth, { autoAlpha: 0.3, duration: 0.28 }, '-=0.25')
    }, heroRef)
    return () => context.revert()
  }, [introFinished, paused, reducedMotion])

  const finishIntro = () => {
    timelineRef.current?.progress(1)
    setIntroFinished(true)
  }

  useEffect(() => {
    if (paused || reducedMotion || !cursorPathRef.current || !window.matchMedia('(pointer: fine)').matches) return undefined
    const points = cursorPoints.current
    let frame = 0
    const move = (event) => {
      if (!heroRef.current?.contains(event.target)) {
        gsap.to(cursorPathRef.current, { autoAlpha: 0, duration: 0.18, overwrite: true })
        return
      }
      const bounds = heroRef.current.getBoundingClientRect()
      points.push({ x: event.clientX - bounds.left, y: event.clientY - bounds.top })
      if (points.length > 14) points.shift()
      if (frame) return
      frame = requestAnimationFrame(() => {
        frame = 0
        const d = points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')
        cursorPathRef.current?.setAttribute('d', d)
        gsap.to(cursorPathRef.current, { autoAlpha: 0.48, duration: 0.22, overwrite: true })
      })
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => { window.removeEventListener('pointermove', move); if (frame) cancelAnimationFrame(frame) }
  }, [paused, reducedMotion])

  return (
    <motion.main className="landing-page" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: reducedMotion ? 0 : 0.35 }}>
      <section className={`landing-hero ${introFinished ? 'intro-finished' : ''}`} ref={heroRef} aria-labelledby="landing-title">
        <div className="landing-topline"><a className="wordmark" href="#top" aria-label="The Practice Room home"><span className="wordmark-icon"><Flower2 size={19} strokeWidth={1.5} /></span><span>THE PRACTICE ROOM</span></a><div className="landing-top-actions"><button className="animation-toggle" onClick={onTogglePaused} aria-pressed={paused} title={paused ? 'Resume animations' : 'Pause animations'}>{paused ? <Play size={14} /> : <Pause size={14} />}<span>{paused ? 'Resume' : 'Pause'} animations</span></button><span className="training-label"><i /> TRAINING TOOL</span></div></div>
        <div className="landing-hero-content">
          <div className="landing-copy">
            <span className="eyebrow">A SPACE TO PRACTISE BEING PRESENT</span>
            <h1 id="landing-title" className="landing-title"><span className="landing-title-line">Somewhere to</span><span className="landing-title-line title-italic">find your way</span><span className="landing-title-line">of listening.</span></h1>
            <p className="landing-lede">Counselling is a practice in paying attention. Step into a conversation, follow what matters, and see what your words make possible.</p>
            <button className="landing-cta" onClick={onEnter}>Enter the practice room <ArrowRight size={17} /></button>
            <div className="landing-footnote"><span className="mini-lock">✳</span> Fictional clients <i>·</i> Learning, not therapy</div>
          </div>
          <div className="landing-art" aria-hidden="true">
            <svg className="landing-thread-svg" viewBox="0 0 650 440" preserveAspectRatio="xMidYMid meet">
              <path className="landing-thread-smooth" d="M30 218 C95 40 160 48 221 186 C279 316 347 369 412 193 C467 42 547 60 622 222 C553 376 475 360 411 211 C350 65 276 63 220 215 C164 362 92 374 30 218Z" />
              <path className="landing-thread-tangle" d="M180 220 C90 168 147 83 231 134 C324 190 220 302 154 229 C85 154 202 75 274 151 C355 237 242 330 176 250 C113 174 243 98 311 179 C388 271 282 331 212 264 C152 207 254 151 326 211 C401 274 334 329 276 271 C221 216 308 171 362 223 C416 277 372 312 331 276" />
              <path ref={cursorPathRef} className="landing-cursor-thread" d="" />
            </svg>
            <span className="art-annotation annotation-top"><span>01</span> THE FIRST MOMENT</span>
            <span className="art-annotation annotation-bottom"><span className="annotation-dot" /> room for another way</span>
            <div className="art-stamp"><Sparkles size={14} /><span>LEARNING<br />BY LISTENING</span></div>
          </div>
        </div>
        <div className="hero-bottom"><span>PSYCHOLOGY STUDENT PRACTICE</span><a href="#story">Follow the thread <ArrowDown size={13} /></a><span>01 / 04</span></div>
        {!introFinished && !reducedMotion && !paused && <button className="skip-intro" onClick={finishIntro}>Skip animation <ArrowUpRight size={14} /></button>}
      </section>
      <Suspense fallback={<div className="story-loading" aria-hidden="true" />}><ScrollStory paused={paused} reducedMotion={reducedMotion} /></Suspense>
      <section className="landing-invitation"><div><span className="eyebrow">THE ROOM IS READY WHEN YOU ARE</span><h2>Begin with a person.<br /><em>Stay for the conversation.</em></h2></div><button className="landing-cta invitation-cta" onClick={onEnter}>Meet your first client <ArrowRight size={17} /></button><span className="invitation-mark" aria-hidden="true">T<br />P<br />R</span></section>
      <footer className="landing-footer"><a className="wordmark footer-mark" href="#top"><span className="wordmark-icon"><BookOpen size={17} /></span><span>THE PRACTICE ROOM</span></a><p>Fictional training conversations for psychology students.</p><span>Not therapy. Not a clinical assessment.</span></footer>
    </motion.main>
  )
}
