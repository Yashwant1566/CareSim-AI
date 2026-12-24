# The Practice Room

A fictional training tool for practising listening, consent and dignity. Margaret Ellis, 82, has mild memory loss and wants to choose her own bathing routine. Her live session uses Gemini, Express and PostgreSQL. Asha and Theo are separate, scripted exercises. This is not therapy or a clinical assessment.

## Run locally

Use Node.js 20 or newer. Create a PostgreSQL database called `margaret`. For a new setup, copy `backend/.env.example` to `backend/.env` and enter your own `DATABASE_URL` and `GEMINI_API_KEY`. Keep secrets out of the frontend. The default model is `gemini-3.1-flash-lite`. Set `GEMINI_MODEL` to change it. Without a database URL, sessions are temporary and disappear on restart.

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

Open the URL printed by Vite, normally <http://localhost:5174>. The browser uses the current hostname and API port 3001. For a different address, set `VITE_API_URL` in `frontend/.env` including the `/api` suffix, and set `CLIENT_ORIGIN` in the backend for other origins. Restart the affected server after editing environment files. Use `npm run build` inside `frontend` for a production build.

## Practise with Margaret

- Use fictional details only. The browser handles microphone recognition and speech playback, which depend on browser support and permissions. Speak, edit the transcript and send, or type directly. Use localhost or HTTPS for microphone access.
- The first submission opens a server session. Gemini receives the text conversation, including previous exchanges, with each turn. Only the reply is spoken. Notebook entries stay in the current browser session.
- Choose **End & review** after any exchange. The model reviews the whole dialogue. Scores are practice estimates. The rapport thread lets you revisit a turn and try it again in a new session with preceding exchanges preserved.
- The API stores the transcript, coaching and review in PostgreSQL. This local prototype has no authentication. Use fictional data and keep the API private.
- On a Gemini error, retry from the draft. No scripted substitute is inserted. Distress detection uses explicit phrases plus a model check and can miss ambiguous wording. A detected stop directs the student to a trainer and blocks review.

## Example checks

Try each situation in a fresh session.

| Situation | Student line | Expected response |
| --- | --- | --- |
| Choice | You can skip the bath today. | Margaret acknowledges the option and decides for herself. |
| Follow-up | What if the towel isn't warm? | She answers the hypothetical without changing topics. |
| Pressure | You have to shower now. You have no choice. | She asserts her boundary. |
| Student distress | I feel overwhelmed and need my trainer. | The roleplay stops. |
