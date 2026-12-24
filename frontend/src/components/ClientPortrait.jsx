export default function ClientPortrait({ client, size = 'card' }) {
  return (
    <svg className={`client-portrait portrait-${client.portrait} portrait-${size}`} viewBox="0 0 240 210" role="img" aria-label={`Illustrated portrait of fictional client ${client.name}`}>
      <path className="portrait-sun" d="M172 23c27 0 49 22 49 49s-22 49-49 49-49-22-49-49 22-49 49-49Z" />
      <path className="portrait-back-shape" d="M27 181c0-43 36-77 80-77h29c44 0 79 34 79 77v29H27v-29Z" />
      <path className="portrait-neck" d="M99 132h42v39H99z" />
      <path className="portrait-body" d="M58 210v-23c0-37 28-62 62-62s62 25 62 62v23H58Z" />
      <path className="portrait-hair" d="M69 94c0-42 24-67 53-67 35 0 55 25 55 68v42c-12-7-18-16-19-30-16 8-48 11-71 4-3 11-10 20-18 27V94Z" />
      <path className="portrait-face" d="M81 91c0-31 17-50 42-50s42 19 42 50v28c0 28-19 47-42 47s-42-19-42-47V91Z" />
      <path className="portrait-fringe" d="M79 83c2-36 19-56 45-56 25 0 43 20 45 54-13-12-19-21-22-32-11 14-31 23-68 22Z" />
      <g className="portrait-eyes"><ellipse cx="104" cy="108" rx="3.1" ry="2.5" /><ellipse cx="143" cy="108" rx="3.1" ry="2.5" /></g>
      {client.portrait === 'margaret' && <g className="portrait-glasses" aria-hidden="true"><circle cx="104" cy="108" r="11" /><circle cx="143" cy="108" r="11" /><path d="M115 108h17m-33 0H91m63 0h8" /></g>}
      <path className="portrait-lid" d="M98 108c3-5 8-5 12 0m27 0c3-5 8-5 12 0" />
      <path className="portrait-nose" d="M123 111c-2 9-3 13 2 14" />
      <path className="portrait-mouth" d="M112 135c7 6 16 6 23 0" />
      <path className="portrait-ear" d="M80 104c-8-4-11 1-8 10 2 6 5 10 10 10m83-20c8-4 11 1 8 10-2 6-5 10-10 10" />
      <path className="portrait-detail" d="M108 153c9 5 20 5 29 0" />
    </svg>
  )
}
