import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const moments = [
  { label: '01 · ARRIVE', title: 'Start with what is here.', copy: 'A pause. A careful look. The small details that tell us how someone is feeling before they find the words.', tone: 'quiet' },
  { label: '02 · LISTEN', title: 'Let their story lead.', copy: 'Stay curious a little longer. Notice the feeling beneath the first answer, and make room for more.', tone: 'warm' },
  { label: '03 · RESPOND', title: 'Offer a little understanding.', copy: 'The thread between two people is made one response at a time. It can soften, strain, and find its way again.', tone: 'clear' },
]

export default function ScrollStory({ paused, reducedMotion }) {
  const sectionRef = useRef(null)
  const threadRef = useRef(null)
  const panelRef = useRef(null)

  useLayoutEffect(() => {
    if (paused || reducedMotion || !sectionRef.current) return undefined
    const context = gsap.context(() => {
      const panels = gsap.utils.toArray('.story-copy')
      gsap.set(panels.slice(1), { autoAlpha: 0, y: 22 })
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: '+=1800',
          pin: panelRef.current,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      })
      tl.fromTo(threadRef.current, { strokeDashoffset: 890 }, { strokeDashoffset: 0, duration: 1.4, ease: 'none' }, 0)
      tl.to('.story-thread-fray', { autoAlpha: 0.85, duration: 0.18 }, 0.55)
        .to('.story-thread-fray', { autoAlpha: 0, duration: 0.22 }, 1.05)
      panels.forEach((panel, index) => {
        if (!index) return
        const at = 0.8 + (index - 1) * 0.85
        tl.to(panels[index - 1], { autoAlpha: 0, y: -18, duration: 0.28 }, at)
          .to(panel, { autoAlpha: 1, y: 0, duration: 0.32 }, at + 0.18)
      })
    }, sectionRef)
    return () => context.revert()
  }, [paused, reducedMotion])

  return (
    <section className="scroll-story" id="story" ref={sectionRef} aria-label="A conversation in three moments">
      <div className="story-sticky" ref={panelRef}>
        <div className="story-intro"><span className="eyebrow">A PRACTICE IN PRESENCE</span><p>Good counselling is less like a script and more like finding a rhythm together.</p></div>
        <div className="story-scene">
          <div className="story-thread-stage" aria-hidden="true">
            <svg viewBox="0 0 200 420" preserveAspectRatio="none">
              <path className="story-thread-base" ref={threadRef} pathLength="890" d="M99 2 C34 54 169 96 97 142 C26 190 174 227 99 277 C26 326 157 371 101 418" />
              <path className="story-thread-fray" d="M99 144 C38 184 152 173 100 211 C48 245 154 226 97 277" />
            </svg>
            <span className="story-knot-label">a moment of uncertainty</span>
          </div>
          <div className="story-people" aria-label="A student and a fictional client talking">
            <div className="story-person student-person"><div className="simple-head student-head"><i /><i /></div><span>student</span></div>
            <div className="story-talk-mark" aria-hidden="true"><span /><span /><span /></div>
            <div className="story-person client-person"><div className="simple-head client-head"><i /><i /></div><span>fictional client</span></div>
          </div>
          <div className="story-copy-stack" aria-live="polite">
            {moments.map((moment, index) => <article className={`story-copy story-copy-${moment.tone}`} key={moment.label}>
              <span className="story-label">{moment.label}</span>
              <h2>{moment.title}</h2>
              <p>{moment.copy}</p>
              <span className="story-count">{String(index + 1).padStart(2, '0')} <i /> 03</span>
            </article>)}
          </div>
        </div>
        <div className="story-footer"><span>Each conversation is a chance to try again.</span><span className="scroll-indicator">Scroll to follow <b>↓</b></span></div>
      </div>
    </section>
  )
}
