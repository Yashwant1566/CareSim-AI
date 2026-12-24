import { BookOpen, ChevronRight, Flower2, HeartHandshake, History, LayoutDashboard, Sparkles } from 'lucide-react'

export default function Sidebar({ view, onNavigate, history, activeSession }) {
  const navItems = [
    { id: 'practice', label: 'Practice room', icon: LayoutDashboard },
    { id: 'history', label: 'Session history', icon: History },
  ]

  return (
    <aside className="sidebar">
      <button className="brand" onClick={() => onNavigate('practice')} aria-label="Margaret home">
        <span className="brand-mark"><Flower2 size={22} strokeWidth={1.8} /></span>
        <span className="brand-copy"><strong>margaret</strong><small>CARE CONVERSATIONS</small></span>
      </button>

      <div className="nav-label">YOUR SPACE</div>
      <nav className="side-nav" aria-label="Main navigation">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item ${view === id ? 'selected' : ''}`} onClick={() => onNavigate(id)}>
            <Icon size={18} strokeWidth={1.8} />
            <span>{label}</span>
            {id === 'history' && history.length > 0 && <span className="nav-count">{history.length}</span>}
            {view === id && <ChevronRight className="nav-chevron" size={15} />}
          </button>
        ))}
      </nav>

      <div className="side-divider" />
      <div className="nav-label">CURRENT PRACTICE</div>
      <div className={`sidebar-session ${activeSession ? 'has-session' : ''}`}>
        <span className="sidebar-session-icon"><HeartHandshake size={18} /></span>
        <span className="sidebar-session-copy">
          <strong>{activeSession ? activeSession.scenarioTitle : 'Shower conversation'}</strong>
          <small>{activeSession ? 'In progress' : 'Person-centred care'}</small>
        </span>
        <span className="online-dot" />
      </div>

      <div className="sidebar-spacer" />
      <div className="sidebar-note">
        <span className="note-icon"><Sparkles size={16} /></span>
        <div><strong>A space to practise</strong><p>Take your time. Learning happens one conversation at a time.</p></div>
      </div>
      <button className="sidebar-resource" onClick={() => onNavigate('practice')}>
        <BookOpen size={16} /> <span>Communication guide</span> <ChevronRight size={14} />
      </button>
      <div className="sidebar-footer"><span className="privacy-lock">✳</span> Fictional learning scenario <span>·</span> Private practice</div>
    </aside>
  )
}
