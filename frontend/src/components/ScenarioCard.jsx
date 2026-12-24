import { ArrowUpRight, Flower2, HeartHandshake, Sunrise } from 'lucide-react'

const iconMap = { sunrise: Sunrise, flower: Flower2, 'heart-handshake': HeartHandshake }

export default function ScenarioCard({ scenario, selected, onSelect, index }) {
  const Icon = iconMap[scenario.icon] || HeartHandshake
  return (
    <button className={`scenario-card ${selected ? 'scenario-selected' : ''}`} onClick={onSelect} style={{ '--card-index': index }}>
      <div className="scenario-card-top">
        <span className="scenario-icon"><Icon size={19} strokeWidth={1.75} /></span>
        <span className="scenario-level">{scenario.level || 'Practice'}</span>
        <ArrowUpRight size={17} className="scenario-arrow" />
      </div>
      <h3>{scenario.title}</h3>
      <p>{scenario.description}</p>
      <div className="scenario-subtitle">{scenario.subtitle}</div>
    </button>
  )
}
