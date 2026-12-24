import { BookOpenText, ChevronDown, Feather, Lightbulb, NotebookPen } from 'lucide-react'

export default function CaseNotebook({ client, turnIndex, note, setNote, onPause, className = '' }) {
  const turn = client.turns[Math.min(turnIndex, client.turns.length - 1)]
  return <aside className={`case-notebook ${className}`} aria-label="Case notebook">
    <div className="notebook-title"><span><BookOpenText size={16} /></span><div><strong>Case notebook</strong><small>For your observations</small></div><span className="notebook-page-mark">A / 01</span></div>
    <div className="notebook-rule" />
    <section className="notebook-section"><span className="notebook-label"><Feather size={12} /> WHAT BRINGS THEM HERE</span><p className="notebook-concern">{client.concern}</p></section>
    <section className="notebook-section notebook-current"><span className="notebook-label"><span className="notebook-live-dot" /> MOMENT {String(Math.min(turnIndex + 1, 5)).padStart(2, '0')} OF 05</span><p>{turn?.clientLine}</p><span className="notebook-prompt">What do you notice?</span></section>
    <label className="notebook-input-wrap"><span className="notebook-label"><NotebookPen size={12} /> YOUR FIELD NOTES</span><textarea value={note} onChange={(event) => setNote(event.target.value)} placeholder="A word, a feeling, something you want to remember…" rows={4} /></label>
    <button className="supervisor-button" onClick={onPause}><span><Lightbulb size={15} /></span><span>Pause and ask supervisor</span><ChevronDown size={14} /></button>
    <p className="notebook-privacy">Notes stay in this practice session.</p>
  </aside>
}
