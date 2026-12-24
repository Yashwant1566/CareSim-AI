import { ArrowLeft, ArrowRight, Check, HeartHandshake, MessageCircleHeart, ShieldCheck, Sparkles } from 'lucide-react'

const metrics = [
  { key: 'communicationScore', label: 'Communication', detail: 'Listening & clarity', icon: MessageCircleHeart, tone: 'sage' },
  { key: 'consentScore', label: 'Consent', detail: 'Choice & permission', icon: ShieldCheck, tone: 'blue' },
  { key: 'dignityScore', label: 'Dignity', detail: 'Respect & agency', icon: HeartHandshake, tone: 'rose' },
]

function ScoreRing({ value }) {
  return <div className="score-ring" style={{ '--score': `${value * 3.6}deg` }}><div><strong>{value}</strong><span>/ 100</span></div></div>
}

export default function FeedbackReport({ session, feedback, onBack, onNewSession }) {
  return (
    <div className="feedback-page">
      <button className="back-link" onClick={onBack}><ArrowLeft size={16} /> Back to practice</button>
      <div className="feedback-heading">
        <div className="feedback-icon"><Sparkles size={20} /></div>
        <div><span className="eyebrow">SESSION COMPLETE</span><h1>Your reflection</h1><p>{session?.scenarioTitle} · A thoughtful conversation is built one moment at a time.</p></div>
      </div>

      <div className="feedback-overview">
        <div className="overall-score"><span className="score-caption">OVERALL PRACTICE SCORE</span><ScoreRing value={feedback.overallScore} /><p>{feedback.summary}</p></div>
        <div className="metric-grid">
          {metrics.map(({ key, label, detail, icon: Icon, tone }) => (
            <div className="metric-card" key={key}>
              <div className={`metric-icon metric-${tone}`}><Icon size={17} /></div>
              <div className="metric-info"><strong>{label}</strong><span>{detail}</span><div className="metric-bar"><i style={{ width: `${feedback[key]}%` }} /></div></div>
              <b className="metric-number">{feedback[key]}</b>
            </div>
          ))}
        </div>
      </div>

      <div className="feedback-columns">
        <section className="feedback-list-card">
          <div className="feedback-section-title"><span className="feedback-check"><Check size={15} /></span><div><h2>What went well</h2><p>Keep bringing these strengths with you.</p></div></div>
          <ul className="feedback-bullets strengths-list">{feedback.strengths.map((item, index) => <li key={index}><span>✓</span>{item}</li>)}</ul>
        </section>
        <section className="feedback-list-card suggestions-card">
          <div className="feedback-section-title"><span className="feedback-lamp"><Sparkles size={15} /></span><div><h2>Try next time</h2><p>Small steps you can practise right away.</p></div></div>
          <ul className="feedback-bullets suggestions-list">{feedback.suggestions.map((item, index) => <li key={index}><span>{String(index + 1).padStart(2, '0')}</span>{item}</li>)}</ul>
        </section>
      </div>

      <div className="feedback-footer"><span><span className="privacy-lock">✳</span> A learning reflection, not a clinical assessment.</span><button className="primary-button" onClick={onNewSession}>Practise another conversation <ArrowRight size={17} /></button></div>
    </div>
  )
}
