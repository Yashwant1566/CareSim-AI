# The Practice Room

The Practice Room is a frontend prototype for psychology students to practise counselling skills with fictional clients. It uses local mock data only; it does not call an AI service or backend.

The experience includes a landing story, three fictional client cases, a five-turn conversation, an evolving rapport thread, a case notebook, a supervisor pause hint, moment-by-moment review, and four plant-based practice indicators. The cases stay focused on everyday concerns and are not therapy or a clinical assessment.

## Run locally

Requirements: Node.js 20 or newer.

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally <http://localhost:5173>).

## Build

```powershell
cd frontend
npm run build
```

## Accessibility and motion

The interface supports keyboard navigation, responsive layouts down to 360px, a pause animation control, and the browser `prefers-reduced-motion` setting. The scroll story is lazy-loaded. Voice input and backend integration are intentionally outside this frontend prototype.

All client names, situations, turns, and feedback notes are fictional and stored in `frontend/src/data/mockData.js`.
