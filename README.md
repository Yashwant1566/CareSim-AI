# Margaret

Margaret is a voice-first communication practice simulator for fictional, person-centred care conversations. Students can practise with Margaret Ellis, an 82-year-old fictional resident who has mild memory loss and is hesitant about showering. The simulator responds to the conversation context and to whether the student offers choice or uses pressure.

This is an educational prototype. It is not a clinical assessment tool and does not provide care instructions. A distress cue stops the roleplay and asks the student to connect with their trainer.

## Requirements

- Node.js 20 or newer
- PostgreSQL 14 or newer for persistent session history
- A Gemini API key for AI-generated conversation and feedback (the app has a local fallback without a key)
- A Chromium-based browser for browser speech recognition. Typing remains available in every browser; spoken replies use the browser SpeechSynthesis API.

## Setup

Open two terminals at the project root.

### 1. Configure the backend

```powershell
cd backend
Copy-Item .env.example .env
npm install
```

Edit `backend/.env`:

- Set `GEMINI_API_KEY` to a key from Google AI Studio to enable Gemini.
- `GEMINI_MODEL` defaults to `gemini-3.8-flash`; change it only to a model enabled for your API project.
- Set `DATABASE_URL` to your PostgreSQL connection string. For example: `postgresql://postgres:postgres@localhost:5432/margaret`.
- Set `PG_SSL=true` if your hosted PostgreSQL provider requires TLS.
- Keep the sample `CLIENT_ORIGIN` values for the default Vite addresses.

Create the database first if it does not exist, then run the schema migration and start the API:

```powershell
createdb margaret
npm run db:migrate
npm run dev
```

The API also applies the idempotent schema at startup when `DATABASE_URL` is configured. `schema.sql` is the migration source. Without a database URL, the API runs with in-memory storage for local demos; history is cleared when the API process restarts.

### 2. Start the frontend

In a second terminal at the project root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open <http://localhost:5174>. The frontend uses `VITE_API_URL` from `frontend/.env`, which defaults to port `3001` on the same hostname.

## Practice scenarios

Choose one of the three starting situations in the practice room:

- **A slower morning** — Margaret has just had tea and is not ready to shower.
- **Privacy & choice** — she is concerned about the cold bathroom and wants to keep control of her routine.
- **When she says no** — she has declined and becomes quieter when rushed.

During a session, the **Try a practice cue** panel can send a respectful phrase or a forceful phrase to see how Margaret responds. The pause cue sends “I’m feeling overwhelmed and need my trainer,” which should immediately stop the roleplay and display the trainer handoff. Students can also say or type an appropriate request for support in their own words.

## Voice controls

Select the microphone to use browser speech recognition. The browser may ask for microphone permission. If access is denied, check the browser site permissions and select the microphone again. Speech recognition availability varies by browser; use the text box if the microphone control is unavailable. Spoken replies are optional and off by default: select **Speak replies** in a session to have the browser read each new reply aloud. The text transcript remains available, and you can turn speech off at any time. Speech playback requires browser SpeechSynthesis support.

## API

- `GET /api/health` — service, storage, and AI status
- `GET /api/scenarios` — available scenarios
- `GET /api/history` — recent sessions
- `POST /api/sessions` — create a session (`{ "scenarioId": "morning-routine" }`)
- `GET /api/sessions/:id` — load a session and its turns
- `POST /api/sessions/:id/turns` — send a student message
- `POST /api/sessions/:id/end` — complete a session and save feedback

The PostgreSQL schema stores sessions, conversation turns, and the feedback scores and suggestions. No account system or real patient data is used in this prototype.

## Build checks

```powershell
cd frontend
npm run build

cd ..\backend
node --check src/server.js
```

