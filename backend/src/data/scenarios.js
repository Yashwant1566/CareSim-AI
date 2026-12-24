export const scenarios = [
  {
    id: 'morning-routine',
    title: 'A slower morning',
    subtitle: 'Build trust at Margaret’s pace',
    description: 'Margaret has had a quiet morning and is not ready to shower yet.',
    icon: 'sunrise',
    level: 'Foundations',
    opening: 'Oh, hello dear. I was just having my tea. Is it morning already? I don’t think I’m ready for a shower just yet.',
  },
  {
    id: 'privacy-first',
    title: 'Privacy & choice',
    subtitle: 'Offer options without pressure',
    description: 'Margaret is worried about feeling cold and wants to keep control of her routine.',
    icon: 'flower',
    level: 'Practice',
    opening: 'A shower? I don’t know… it’s always so chilly in there, and I like to do things in my own time.',
  },
  {
    id: 'resistance',
    title: 'When she says no',
    subtitle: 'Stay calm when a conversation gets tense',
    description: 'Margaret has declined twice and becomes quieter when she feels rushed.',
    icon: 'heart-handshake',
    level: 'Challenge',
    opening: 'I said I don’t want one. Please don’t keep asking me over and over.',
  },
]

export function getScenario(id) {
  return scenarios.find((scenario) => scenario.id === id) ?? scenarios[0]
}
