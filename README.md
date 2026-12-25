# CareSim AI

A fictional training tool for practising listening, consent and dignity. Margaret Ellis, 82, has mild memory loss and wants to choose her own bathing routine. Her live session uses Gemini, Express and PostgreSQL. Asha and Theo are separate, scripted exercises. This is not therapy or a clinical assessment.

## Run locally

Use Node.js 20 or newer. Create a PostgreSQL database called `margaret`. For a new setup, copy `backend/.env.example` to `backend/.env` and enter your own `DATABASE_URL` and `GEMINI_API_KEY`. Keep secrets out of the frontend. The default model is `gemini-3.1-flash-lite`. Set `GEMINI_MODEL` to change it. PostgreSQL is required for accounts and practice.

Run the API in one terminal from the project root.

```powershell
cd backend
npm install
npm run db:migrate
npm run dev
```

The API applies the same idempotent schema on startup. Check <http://localhost:3001/api/health> for database availability and model configuration. This check does not send a Gemini request. Run only one server per port.

Run Vite in a second terminal from the project root.

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally <http://localhost:5174>. The browser uses the current hostname and API port 3001. For a different address, set `VITE_API_URL` in `frontend/.env` to the backend origin or its `/api` URL, and set `CLIENT_ORIGIN` in the backend for other origins. The frontend adds `/api` when it is missing. In production (including Render), set `VITE_API_URL` in the frontend service's build environment to the backend origin, for example `https://<backend-host>/api`; Vite embeds it at build time, so rebuild and redeploy the frontend after changing it. Use `npm run build` inside `frontend` for a production build.

## Accounts and progress

Choose **Begin Simulation** to register or **Sign in** for an existing account. Use an email address and a password of 12–256 characters. The API stores salted scrypt password hashes and issues a seven-day HttpOnly cookie. **Account → Sign out** revokes the current login. For separate frontend and API origins, set `CLIENT_ORIGIN` to the exact frontend origin. Production cookies use `SameSite=None; Secure`, so set `NODE_ENV=production` and serve the API over HTTPS. Browsers that block third-party cookies may still require serving the frontend and API from the same site.

**My progress** shows your most recent skills and completed sessions. Select a session to revisit the dialogue, notes and review. Guided exercises use local estimates. Pre-account sessions are kept without an owner and excluded from account history.

## Practise with Margaret

Choose **Begin Simulation** for Margaret or **Practice room** to browse the other fictional cases. The Three.js portrait reacts to listening, processing and browser speech playback. Word boundary events help time mouth movement where supported. The microphone meter uses the Web Audio API. A matching still portrait is available when WebGL is unavailable. The orbit control pauses visual motion, and the pause button pauses the session timer and opens the supervisor options.

- Use fictional details only. The browser handles microphone recognition and speech playback, which depend on browser support and permissions. Speak, edit the transcript and send, or type directly. Use localhost or HTTPS for microphone access.
- The first submission opens a server session. Gemini receives the text conversation, including previous exchanges, with each turn. Only the reply is spoken. Notes are saved with completed reviews and are excluded from Gemini requests.
- Choose **End session** after any exchange. The model reviews the whole dialogue. Scores are practice estimates. The rapport thread lets you revisit a turn and try it again in a new session with preceding exchanges preserved.
- The API stores your transcript, coaching and review in PostgreSQL. Use fictional case details only.
- On a Gemini error, retry from the draft. No scripted substitute is inserted. Distress detection uses explicit phrases plus a model check and can miss ambiguous wording. A detected stop directs the student to a trainer and blocks review.

## Example checks

Try each situation in a fresh session.

| Situation | Student line | Expected response |
| --- | --- | --- |
| Choice | You can skip the bath today. | Margaret acknowledges the option and decides for herself. |
| Follow-up | What if the towel isn't warm? | She answers the hypothetical without changing topics. |
| Pressure | You have to shower now. You have no choice. | She asserts her boundary. |
| Student distress | I feel overwhelmed and need my trainer. | The roleplay stops. |
