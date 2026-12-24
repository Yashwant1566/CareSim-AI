import { Pause, Play } from 'lucide-react'

export default function MotionToggle({ paused, onClick, compact = false }) {
  const Label = paused ? Play : Pause
  return <button className={`motion-toggle-control ${compact ? 'motion-toggle-compact' : ''}`} onClick={onClick} aria-pressed={paused} aria-label={paused ? 'Resume animations' : 'Pause animations'} title={paused ? 'Resume animations' : 'Pause animations'}>
    <Label size={14} /><span>{paused ? 'Resume' : 'Pause'} animations</span>
  </button>
}
