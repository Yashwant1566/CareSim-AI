import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'

function nodePositions(entries) {
  return entries.map((_, index) => {
    const y = 34 + index * 72
    const strategy = entries[index]?.strategy
    const value = strategy === 'rushed' || strategy === 'judgemental' ? (index % 2 ? -24 : 24) : strategy === 'supportive' ? (index % 2 ? -9 : 9) : strategy === 'curious' ? (index % 2 ? -14 : 14) : 0
    return { x: 80 + value, y, strategy }
  })
}

function pathFor(nodes) {
  if (!nodes.length) return "M80 0V0"
  return nodes.map((node, index) => {
    if (index === 0) return `M80 0 Q80 16 ${node.x} ${node.y}`
    const previous = nodes[index - 1]
    const mid = (previous.y + node.y) / 2
    const bend = node.x - previous.x
    return `C ${previous.x + bend * .68} ${mid - 3} ${node.x - bend * .22} ${mid + 3} ${node.x} ${node.y}`
  }).join(' ')
}

function knotFor({ x, y }, index) {
  const side = index % 2 ? -1 : 1
  const cx = x + side * 19
  return `M ${x} ${y - 13} C ${cx} ${y - 31}, ${cx} ${y + 30}, ${x} ${y + 12} C ${x - side * 17} ${y - 5}, ${x + side * 17} ${y - 5}, ${x} ${y - 13}`
}

export function threadLabel(entries) {
  const last = [...entries].reverse().find((entry) => entry?.strategy)?.strategy
  if (!last) return 'The thread is just beginning.'
  if (last === 'rushed' || last === 'judgemental') return 'A little strain in the thread. There is room to return.'
  if (last === 'supportive') return 'The thread feels more open.'
  return 'The thread is being explored.'
}

export default function RapportThread({ entries = [], activeIndex = -1, onSelect, paused = false, label = true, animate = true, compact = false }) {
  const pathRef = useRef(null)
  const viewport = useRef(null)
  const nodes = nodePositions(entries)
  const height = Math.max(360, entries.length * 72)
  const meaning = threadLabel(activeIndex < 0 ? entries : entries.slice(0, activeIndex + 1))
  useLayoutEffect(() => {
    const el = viewport.current
    const selected = activeIndex < 0 ? entries.length - 1 : activeIndex
    el.scrollTop = (selected + 0.5) * 72 - el.clientHeight / 2
  }, [entries.length, activeIndex])
  const d = pathFor(nodes)
  useLayoutEffect(() => {
    const path = pathRef.current
    if (!path) return undefined
    if (!animate || paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      path.style.strokeDasharray = 'none'
      path.style.strokeDashoffset = '0'
      return undefined
    }
    const length = path.getTotalLength()
    gsap.killTweensOf(path)
    gsap.set(path, { strokeDasharray: length, strokeDashoffset: length })
    const tween = gsap.to(path, { strokeDashoffset: 0, duration: entries.length ? .72 : 0, ease: 'power2.out' })
    return () => tween.kill()
  }, [d, entries.length, animate, paused])

  return <div className={`rapport-thread ${compact ? 'rapport-thread-compact' : ''}`}>
    {label && <div className="rapport-thread-heading"><span className="thread-heading-dot" /><span>RAPPORT THREAD</span></div>}
    <div ref={viewport} className="thread-viewport"><div className="thread-graphic" style={{ height }}>
      <svg viewBox={`0 0 160 ${height}`} preserveAspectRatio="none" role="img" aria-label={`Rapport thread: ${meaning}`}>
        <path className="thread-guide" d={`M80 0V${height}`} />
        <path ref={pathRef} className="thread-path" d={d} />
        {nodes.map((node, index) => <g key={index} className={`thread-knot ${node.strategy === 'rushed' || node.strategy === 'judgemental' ? 'knot-on' : ''}`}>
          {(node.strategy === 'rushed' || node.strategy === 'judgemental') && <path d={knotFor(node, index)} />}
          <circle className="thread-node-core" cx={node.x} cy={node.y} r="4.5" />
        </g>)}
      </svg>
      <div className="thread-hit-targets">
        {nodes.map((node, index) => <span key={index} className="thread-node-label" style={{ top: `${node.y / height * 100}%`, left: `${node.x / 160 * 100}%` }}>
          {onSelect ? <button onClick={() => onSelect(index)} aria-label={`Review turn ${index + 1}`} aria-current={activeIndex === index ? 'step' : undefined}>{index + 1}</button> : <i aria-hidden="true">{index + 1}</i>}
        </span>)}
      </div>
    </div></div>
    {label && <p className="thread-meaning" aria-live="polite">{meaning}</p>}
  </div>
}
