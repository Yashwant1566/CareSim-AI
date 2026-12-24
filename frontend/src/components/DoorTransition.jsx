import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { Flower2 } from 'lucide-react'

export default function DoorTransition({ open, paused, reducedMotion, onComplete }) {
  const overlayRef = useRef(null)
  const leftRef = useRef(null)
  const rightRef = useRef(null)
  useLayoutEffect(() => {
    if (!open) return undefined
    if (paused || reducedMotion) {
      onComplete()
      return undefined
    }
    const context = gsap.context(() => {
      gsap.set([leftRef.current, rightRef.current], { transformPerspective: 850, transformOrigin: 'left center' })
      gsap.timeline().to(overlayRef.current, { autoAlpha: 1, duration: .12 })
        .to(leftRef.current, { rotateY: -104, xPercent: -2, duration: .62, ease: 'power3.inOut' }, .12)
        .to(rightRef.current, { rotateY: 104, xPercent: 2, transformOrigin: 'right center', duration: .62, ease: 'power3.inOut' }, .12)
        .call(onComplete, [], .78)
    }, overlayRef)
    return () => context.revert()
  }, [open, paused, reducedMotion, onComplete])
  if (!open) return null
  return <div className="door-overlay" ref={overlayRef} role="status" aria-live="polite">
    <div className="door-opening"><span className="door-light"><Flower2 size={29} /></span><span className="door-caption">A ROOM OPENS</span></div>
    <div className="door-panel door-panel-left" ref={leftRef}><span className="door-plaque">THE PRACTICE ROOM</span><i /></div>
    <div className="door-panel door-panel-right" ref={rightRef}><span className="door-number">01</span><i /></div>
  </div>
}
